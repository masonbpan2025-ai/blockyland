import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, frameFor, shotKind, twoSharp, fightWhip, framedShot, truck, rackFocus, travelCam, snapZoom, whipIn } from '../../../cineShots.js';
import { gameHorse } from '../../../cineHorse.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import { route } from '../../../cineGait.js';
import * as R from '../../../cineRide.js';
import * as Camera from '../../../cineCrowdShots.js';
import * as AB from '../../../cineArmyBattle.js';
import * as AR from '../../../cineArchery.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { skinMarks, HALDOR_MUD, HALDOR_MUD_KEEP } from './faceMarks.js';
import { mixClip } from './sound.js';
import { makeSets, FH, FG, FL, HILL_AT, QI_CAMP, SOR_CAMP } from './clip17/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S as SH, SHOTS, GATE_SHOTS, HILL_SHOTS } from './clip17/timeline.js';
import { doorCast, doorScene, DOOR_KEY } from './flashes/door.js';
// (the hash clip 12's battle.js had: copied here on 2026-12-12 when clips 12-16 were set aside for their re-make, so this clip's picture is unchanged)
const hsh = (i, a) => { const s = Math.sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - Math.floor(s); };
import { MIX, makeSound } from './clip17/sound.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 17 (III.7, "Fluke!" and the war speedrun), the speed process, 2026-12-11 (clips/INVENTIONS.md I17-1..). Goldport by day: the Gilded Throne Hall (clip 3's set), where Haldor storms in with red Longspoon mud on his armour and throws his
// dented helmet across the floor, the court frozen and eyes down; then Goldport's front gate (clip 6's), where he rides out beside Sorrel's army and, after a whip-pan, gallops back through the same gate and the same lens with arrows in
// his shield and cape and Luvale's banners on his heels. The skills' own: arm-gestures (the throw, the wipe), facial-acting S3-S4 (the court's frozen faces, the fury), camera-shots S16 (fightWhip), archery (an arrow is IN what it hits),
// horse-riding (createMount, ridePath), the drumless army-rush crowd (instanced Sorrel soldiers). Hand-made: Haldor's mud, the dent, the mud on his face, his shield on the ride, the arrows' seats, the run of Sorrel's army, Luvale's riders.
const sets = await makeSets();
const { stage, scene, at } = sets;
const { PI, sin, cos, min, max, hypot, atan2, exp, log } = Math;
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const lin = (t, a, b) => min(1, max(0, (t - a) / (b - a)));
const WEST = PI / 2, EAST = -PI / 2;
const lerp = (a, b, k) => a + (b - a) * k;
const w2 = (x, z) => { const p = at(x, 0, z); return [p[0], p[2]]; };
const yawTo = (a, b) => atan2(-(b[0] - a[0]), -(b[1] - a[1]));

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen, ...rest17] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' }),
  ...[0, 1, 2, 3, 4].map(k => copy('qiNoble0', () => EC.qiNoble(k), `noble${k}`)), ...[0, 1].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `lub${k}`))]);
const nobles = rest17.slice(0, 5), luRiders = rest17.slice(5);   // (two Luvale banner riders: the draws budget; B-41: at Chariot Hill, never at Goldport)
// (B-41) the two hosts' standard-bearers in `out` (I17-11): a Qi swordsman and a Sorrel soldier of the cast, each on a 1.4 horse with his realm's banner (the banner riders' carry, I17-5)
const bearers = await Promise.all([copy('qiSwordsman0', () => EC.qiSwordsman(1), 'qiBearer'), copy('sorrelSoldier0', () => EC.sorrelSoldier(1), 'sorBearer')]);
const OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop'];
for (const f of [haldor, galen, ...nobles, ...luRiders, ...bearers]) { for (const k of OFF) if (f.props?.[k]) f.props[k].visible = false; for (const o of Object.values(f.props ?? {})) if (o && o.parent && (o.parent === f.handR || o.parent === f.handL)) o.visible = false; }
// ---- the mud (I17-1): red Longspoon clay on Haldor's armour, tunic, cape and hands: a canvas copy of each texture with blotches, thick low, a few high; the head is left to the face's own mud (below)
function muddy(fig) {
  const skip = new Set(); fig.head.traverse(o => skip.add(o)); const done = new Map(); let s = 29; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const MUD = ['rgba(128,52,30,.93)', 'rgba(98,38,24,.93)', 'rgba(150,70,40,.9)'], MC = new T.Color(0x7a3a24);
  fig.traverse(o => { if (!o.isMesh || skip.has(o)) return; const mats = [].concat(o.material), made = mats.map(m => { if (!m) return m; if (done.has(m)) return done.get(m); let out = m;
    if (m.map?.image) { const src = m.map.image, w = src.width || 16, h = src.height || 16, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(src, 0, 0);
      for (let i = 0; i < Math.round(w * h / 6); i++) { const y = r() * h; if (r() > .16 + .62 * (y / h) ** 2) continue; g.fillStyle = MUD[Math.floor(r() * 3)]; g.fillRect(Math.floor(r() * w), Math.floor(y), 1 + Math.floor(r() * 3), 1 + Math.floor(r() * 3)); }
      const tex = m.map.clone(); tex.image = c; tex.needsUpdate = true; out = m.clone(); out.map = tex; }
    else if (m.color) { out = m.clone(); out.color.lerp(MC, .24); }
    done.set(m, out); return out; }); o.material = Array.isArray(o.material) ? made : made[0]; });
}
muddy(haldor);
// ---- the helmet: Haldor's own golden one. (B-30, 2026-12-14, SKILL_CALLS rule 0b; the user on clip 10: "holding the helmet is an invented thing") he storms in WEARING it, takes it off with both
// hands at its sides and throws it in one go: no stretch of carrying it in his fist. Dented (I17-2): a dark notch on its crown (the tenth's squash is gone: it would pop as the helmet left his head)
const helmet = haldor.props.helmet;
const WS = helmet.getWorldScale(V(0, 0, 0)).clone();
haldor.updateMatrixWorld(true);
const HPAR = helmet.parent, HP0 = helmet.position.clone(), HQ0 = helmet.quaternion.clone(), HREL = haldor.worldToLocal(new T.Box3().setFromObject(helmet).getCenter(V(0, 0, 0)));   // (where it sits on his head: its parent and place, and its middle in his own frame)
scene.add(helmet); helmet.scale.copy(WS);
const hBox = new T.Box3().setFromObject(helmet), HH = hBox.max.y - hBox.min.y, HW = hBox.max.x - hBox.min.x, RIMW = HW / 2 + .03;   // (RIMW: a fist's place at its side)
{ const dent = new T.Mesh(new T.BoxGeometry(.17 / WS.x, .06 / WS.y, .15 / WS.z), new T.MeshStandardMaterial({ color: 0x3a3020, roughness: .9 })); dent.position.set(.06 / WS.x, (HH * .93) / WS.y, -.02 / WS.z); dent.rotation.z = .4; helmet.add(dent); }
const WSD = WS.clone();
const HCEN = (() => { const p = helmet.position.clone(), q = helmet.quaternion.clone(); helmet.position.set(0, 0, 0); helmet.quaternion.identity(); helmet.updateMatrixWorld(true); const c = new T.Box3().setFromObject(helmet).getCenter(V(0, 0, 0)); helmet.position.copy(p); helmet.quaternion.copy(q); helmet.updateMatrixWorld(true); return c; })();   // (its middle from its origin, level)
// ---- his shield for the ride (I17-3): the game's, in Qi's azure and gold (the cast gives Haldor no shield); hidden in the hall
const shield = EC.realmShield(haldor, { plankColor: EC.QI.azure, plankDark: EC.QI.deep, trimColor: EC.QI.gold, rimEdgeColor: '#8a6a1a', gripGap: .155 });   // (B-41 r2: the board 3 cm further off the grip, .155 for the cast's .125: at .125 it lay 1.9 cm in his forearm 3 cm above the fist on the ride, the grips check)
// (the shield stays as the cast hangs it: moving the board along the wrist made the grips check worse, 4.1 cm at the fist at its deepest as it is)
// ---- the mud on his face (I17-4): painted into his own skin pixels (faceMarks.js, flush with the face, eyes, brows and mouth clear); the wipe takes the cheek's patches off (the forehead's smear stays)
const skin = skinMarks(haldor);
// (B-28, OPPS-clip17 row 1) a Luvale horse-archer at Haldor's heels (the cast's own Luvale archer, his bow the archery kit's)
const hunter = await copy('luArcher0', () => EC.luArcher(0), 'luHunter'); for (const k of OFF) if (hunter.props?.[k]) hunter.props[k].visible = false;
const DC = await doorCast();   // (B-33: the farmer's last basket at a Goldport door, the cutaway under "Bleed your own farmers": flashes/door.js)
const cast = [haldor, galen, ...nobles, ...luRiders, ...bearers, hunter, ...DC.list];
const story = { id: 'broken-blocks-2-clip17', subsEndAtCut: true, title: '临淄', englishTitle: '"Fluke!" and the war speedrun', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: SH.rage + 1, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .04) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
// the court, each frozen in his own way: how far the head is down, turned, how stiff the back (S3-S4: eyes down, nobody dares)
const NB = [{ p: .42, y: .25, l: .06 }, { p: .3, y: -.2, l: -.02 }, { p: .24, y: .3, l: .02 }, { p: .5, y: -.3, l: .08 }, { p: .34, y: .12, l: -.04 }];
const idle = { haldor: live(71, A.addPose(REST, { lean: -.05, spine: -.04, headPitch: .05 }), .05), galen: live(72, REST, .02), n: nobles.map((_, i) => live(40 + i, A.addPose(REST, { headPitch: NB[i].p, headYaw: NB[i].y, lean: NB[i].l }), .012)) };

// ================================================================== the hall (clip 3's coordinates, the floor at y 6): Haldor's storm, the throw, where everyone stands
const H1 = [-4.6, 32.0], GM = [-0.6, 34.2];
// (B-21) the two-shot's lens is on the pair's south side, square to the line between them; each body is cheated .3 rad toward it (as a stage actor stands), the head still on the other
// (FACIAL_ACTING S3e cheats the heads, facialActingFilm.js:204, :236; a pair face to face 4.6 m apart is two profiles without it)
const PAIR = (() => { const a = w2(...GM), b = w2(...H1), dx = b[0] - a[0], dz = b[1] - a[1]; let n = [-dz, dx]; if (n[1] > 0) n = [dz, -dx]; return atan2(-n[0], -n[1]); })();
const toward = (y, to, a) => { const d = atan2(sin(to - y), cos(to - y)); return y + Math.sign(d) * Math.min(Math.abs(d), a); };
const NOB = [[-8.6, 26.4, 'S'], [-4.2, 26.0, 'S'], [1.4, 26.3, 'S'], [-6.6, 38.0, 'N'], [.4, 37.8, 'N']].map(([x, z, d]) => ({ x: w2(x, z)[0], z: w2(x, z)[1], yaw: d === 'S' ? PI : 0 }));
const rt = (t, x, z, yaw) => [t, ...w2(x, z), ...(yaw !== undefined ? [{ yaw }] : [])];
const wH = route([rt(0, -17.0, 32.0, EAST), rt(3.0, ...H1, EAST), rt(4.4, ...H1, toward(yawTo(H1, GM), PAIR, .3))], { leg: haldor });
const pHa = G.perform(haldor), CARRY_R = [.16, -.42, .5];
// (B-30) the helmet off his head as he comes in (frames from T_OFF; clip 8's crowning in reverse, clip08/transit.js:86-98, its two hands on the rim as world keys): both hands up to its sides (0-8),
// lifted 0.2 m straight up off his head and turned level with him (8-18), the left hand lets go and the right brings it down before his shoulder (18-28), where the throw starts (E.TH): it is never carried
const OFF_F = 28, T_OFF = E.TH - OFF_F / FPS, LIFT_H = .2, _dm = new T.Object3D();
let hNow = 0, wornNow = null;   // (wornNow: the helmet's middle on his head this frame, read by haldorHall's first posing)
const liftK = t => sm(T_OFF + 8 / FPS, T_OFF + 18 / FPS, t);
const wornC = t => { const w = wH(t); _dm.position.set(w.x, FH, w.z); _dm.rotation.set(0, w.yaw, 0); _dm.scale.copy(haldor.scale); _dm.updateMatrixWorld(true); return { c: (wornNow ? wornNow.clone() : _dm.localToWorld(HREL.clone())).add(V(0, LIFT_H * liftK(t), 0)), yaw: w.yaw }; };
const rimKey = s => ({ world: () => { const o = wornC(hNow); return o.c.add(V(cos(o.yaw), 0, -sin(o.yaw)).multiplyScalar(s * RIMW)).add(V(0, -HH * .1, 0)); }, drag: 0, elbow: 'out' });
const gOff = { R: [{ f: 0, rest: true }, { f: 8, ...rimKey(1), ease: 'inout', bow: .1 }, { f: 18, ...rimKey(1) }, { f: OFF_F, arm: CARRY_R, ease: 'inout', bow: .06 }],
  L: [{ f: 0, rest: true }, { f: 8, ...rimKey(-1), ease: 'inout', bow: .1 }, { f: 18, ...rimKey(-1) }, { f: 26, rest: true, ease: 'inout', bow: .08 }], marks: { off: 18 }, frames: OFF_F };
const mOff = pHa.add(T_OFF, gOff);
const AIM = P(.8, FH + .06, 30.5);
const gTh = G.throwOver(haldor, { side: 'R', at: AIM, from: { arm: CARRY_R } }), mTh = pHa.add(E.TH, gTh);
const mWipe = pHa.add(E.WIPE, G.wipe(haldor, { side: 'L' }));
let tNow = 0;
function haldorHall(t) {
  hNow = t; const w = wH(t), q = { ...idle.haldor(t), y: FH };
  const go = () => act(haldor, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: FH }, t, pHa.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, q));
  const u = (t - T_OFF) * FPS; wornNow = null;
  if (u > 0 && u < OFF_F) { go(); haldor.updateMatrixWorld(true); const wq = HPAR.getWorldQuaternion(new T.Quaternion()).multiply(HQ0); wornNow = HPAR.localToWorld(HP0.clone()).add(HCEN.clone().applyQuaternion(wq)); }   // (B-30: posed once to find his head this frame, his stride's lean in it; the arms do not move it)
  go();
}
// the helmet: in his fist, then flung at the floor (G.flight), then bouncing, skidding and rolling to a stop (a small simulation, I17-2)
let HFLY = null, flyM = null;
function simHelmet() {
  haldorHall(mTh.release); const hand = handOf(haldor, 'R'); flyM = G.flight(hand, AIM, { time: .5 });
  const dt = 1 / 120, p = hand.clone(), v = flyM.velocity(0), rot = [0, 0, 0], spin = [7, 3, 9], trace = [], FL = FH + .02 + HW * .42; let still = 0;
  for (let n = 0; n < 480; n++) { trace.push([p.x, p.y, p.z, rot[0], rot[1], rot[2]]); v.y -= 9.8 * dt; p.addScaledVector(v, dt); for (let k = 0; k < 3; k++) rot[k] += spin[k] * dt;
    if (p.y <= FL) { p.y = FL; if (v.y < -.7) { v.y *= -.38; v.x *= .8; v.z *= .8; spin[0] *= .8; spin[2] *= -.7; } else { v.y = 0; const f = exp(-2.4 * dt); v.x *= f; v.z *= f; const sp = hypot(v.x, v.z); const k = sp < 1.3 ? 1 - exp(-9 * dt) : 0; for (let i = 0; i < 3; i++) spin[i] *= exp(-5 * dt); rot[0] += (0 - rot[0]) * k; rot[2] += (PI / 2 + .12 - rot[2]) * k; if (sp < .04) still++; } } }
  haldorHall(0); return trace;
}
function helmetAt(t, gate) {
  if (gate) { helmet.visible = false; return; } helmet.visible = true;
  const yaw = haldor.rotation.y;
  const u = (t - T_OFF) * FPS;
  if (u < 8) { haldor.updateMatrixWorld(true); helmet.position.copy(HPAR.localToWorld(HP0.clone())); helmet.quaternion.copy(HPAR.getWorldQuaternion(new T.Quaternion()).multiply(HQ0)); helmet.scale.copy(WS); return; }   // (on his head)
  if (t < mTh.release) {   // (between his hands, then in his right fist on its way to the throw: the fists as they are posed)
    const R = handOf(haldor, 'R'), Lh = handOf(haldor, 'L'), rt = V(cos(yaw), 0, -sin(yaw)), fw = V(-sin(yaw), 0, -cos(yaw));
    const q = HPAR.getWorldQuaternion(new T.Quaternion()).multiply(HQ0).slerp(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw), sm(8, 18, u));
    const c = (u < 18 ? R.clone().add(Lh).multiplyScalar(.5) : R.clone().addScaledVector(rt, -RIMW)).add(V(0, HH * .1, 0));
    const oA = c.sub(HCEN.clone().applyQuaternion(q)), oB = R.clone().addScaledVector(fw, .08).add(V(0, HH * .35, 0));
    helmet.position.copy(oA.lerp(oB, sm(18, OFF_F, u))); helmet.quaternion.copy(q); helmet.scale.copy(WS); return; }
  HFLY ??= simHelmet(); const q = HFLY[min(HFLY.length - 1, Math.round((t - mTh.release) * 120))]; helmet.position.set(q[0], q[1], q[2]); helmet.rotation.set(q[3], q[4] + 1.1, q[5]); helmet.scale.copy(WSD);
}
const galenAt = t => act(galen, { x: w2(...GM)[0], z: w2(...GM)[1], yaw: toward(yawTo(GM, H1), PAIR, .3), y: FH }, t, { ...idle.galen(t), y: FH });
const nobleAt = (i, t) => act(nobles[i], { ...NOB[i], y: FH }, t, { ...idle.n[i](t), y: FH });

// ================================================================== the gate: Haldor's white warhorse out (a canter, 7 m/s) and back (a gallop, 11 m/s); Luvale's three banner riders on 1.4 horses on his heels (I17-5)
const hHa = EC.warhorse({ name: 'hHaldor', coat: 'white' });
const hLu = ['chestnut', 'brown'].map((coat, i) => R.createRideHorse({ name: `hLub${i}`, coat, size: 1.4 }));
const hHu = R.createRideHorse({ name: 'hHunter', coat: 'brown', size: 1.4 });
const hBe = ['gray', 'chestnut'].map((coat, i) => R.createRideHorse({ name: `hBearer${i}`, coat, size: 1.4 }));   // (B-41: the bearers' horses)
for (const h of [hHa, ...hLu, hHu, ...hBe]) scene.add(h);
bearers.forEach((b, i) => { b.props.banner = sets.banner(b.handR, i ? 'sorrel' : 'qi', { turn: !!i }); });   // (B-41 r2: the Sorrel soldier's fist holds the cloth a quarter-turn round from the Qi swordsman's: turned, both cloths face the march)
luRiders.forEach(b => { b.props.banner = sets.banner(b.handR); });
// (B-21: out at a walk at the head of Sorrel's column, as CROWD_SHOTS S10-S12's Tusker leads his men: crowdShotsFilm.js:262-266, VAN_GAP 9, WALK 1.5)
const GZ = 32.0, XOUT = -179, VOUT = 1.6, XL = -196, VBACK = 11, T_OUT = SH.out, T_BACK = SH.back, VAN_GAP = 6.5;   // (B-41 r2: he starts 2.5 m further out and the columns close up from 9 m to 6.5 m, so both hosts' first ranks are out of the gate's shade in the close)
const outPath = R.ridePath([[T_OUT - 4, ...w2(XOUT + VOUT * 4, GZ)], [END + 3, ...w2(XOUT - VOUT * (END + 3 - T_OUT), GZ)]], { horse: hHa, groundAt: () => FG, yaw0: WEST });
const xOut = t => XOUT - VOUT * (t - T_OUT);
// (B-41) the two standard-bearers ride at the head of the two columns, BEARER_GAP behind him: Qi's on the south file (ZQ), Sorrel's on the north (ZS); the gate is open z 29..36
const ZQ = 30.9, ZS = 34.1, BEARER_GAP = 3.2;   // (B-41 r2: 3.2, so both banners fly either side of his head in the close)
const pBe = [ZQ, ZS].map((z, i) => R.ridePath([[T_OUT - 4, ...w2(XOUT + BEARER_GAP + VOUT * 4, z)], [END + 3, ...w2(XOUT + BEARER_GAP - VOUT * (END + 3 - T_OUT), z)]], { horse: hBe[i], groundAt: () => FG, yaw0: WEST, phase: .35 + .3 * i }));
// back (B-41): the whip lands on the gate key at T_LAND, where B-21 had him at that moment (x -181.4), at the gallop (11 m/s)
const T_LAND = SH.back + 8 / FPS, TB0 = T_LAND - (-181.4 - XL) / VBACK;
const bx = t => XL + VBACK * (t - TB0);
const backPath = (name, dx, z, beast) => R.ridePath([[T_BACK - 1, ...w2(bx(T_BACK - 1) + dx, z)], [END + 3, ...w2(bx(END + 3) + dx, z)]], { horse: beast, groundAt: () => FG, yaw0: EAST });
const pBack = backPath('ha', 0, GZ, hHa);
// ---- (B-41) Chariot Hill (Luvale's coordinates, sets.js HILL): Haldor stands before Qi's camp; as Sorrel breaks he rides out west toward it at the gallop (6.5 m/s/s), the arrow lands at T_HIT,
// he pulls up hard (7.5 m/s/s), wheeling round to his right on a short arc, and stands facing the rout; as Qi's host falls back he gallops after it. The horse-archer comes in from behind Qi's lines (north-east), 6.5 m behind
// him in his own lane through `hunt` (HORSE_RIDING III hunted, B-28's numbers), then sheers off south and passes him 4 m clear
const HP = (x, y, z) => V(...HILL_AT(x, y, z)), h2 = (x, z) => { const p = HILL_AT(x, 0, z); return [p[0], p[2]]; };
const HZ = 41.5, STOP = { stop: true }, onHill = keys => keys.map(([t, x, z, o]) => [t, ...h2(x, z), ...(o ? [o] : [])]);
const pHill = R.ridePath(onHill([[28.0, 156, HZ, STOP], [32.2, 156, HZ, STOP], [32.6, 155.5, HZ], [33.0, 153.9, HZ], [33.4, 151.3, HZ], [33.8, 147.6, HZ], [34.2, 143.4, HZ], [34.55, 139.7, HZ], [34.9, 136.5, HZ],
  [35.25, 134.4, 41.3], [35.6, 133.0, 40.5], [35.95, 132.6, 39.4], [36.3, 133.3, 38.7], [36.75, 134.1, 38.5, STOP], [37.4, 134.1, 38.5, STOP], [37.9, 135.4, 38.4], [38.3, 138.0, 38.2], [39.0, 144.8, 38.0], [40.0, 155, 38.0],
  [END + 3, 155 + 10.5 * (END + 3 - 40), 38.0]]), { horse: hHa, groundAt: () => FL, yaw0: WEST });
const pHu = R.ridePath(onHill([[31.4, 177.5, 47], [32.4, 168, 44.5], [33.0, 162, 43], [33.4, 157.8, HZ], [33.8, 154.1, HZ], [34.2, 149.9, HZ], [34.5, 146.9, 41.35], [34.9, 143.2, 39.7], [35.4, 138.6, 37.2],
  [35.95, 133.0, 35.5], [37.0, 122.2, 35.4], [38.4, 107.6, 36], [END + 3, 107.6 - 10.5 * (END + 3 - 38.4), 36.5]]), { horse: hHu, groundAt: () => FL, yaw0: WEST });
const seated = (beast, rider) => R.createMount(beast, rider, q => { const { x, z, yaw, ...rest } = q; director.act(rider, { x, z, yaw, phase: 0, stride: 0 }, tNow, rest); });
const mHa = seated(hHa, haldor), mLu = luRiders.map((b, i) => seated(hLu[i], b)), mHu = seated(hHu, hunter), mBe = bearers.map((b, i) => seated(hBe[i], b));
const KEEP = ['twist', 'lean', 'tilt', 'spine', 'headYaw', 'headPitch', 'headRoll', 'look', 'lookAmt', 'shrugL', 'shrugR', 'liftL', 'liftR'];
const keysOf = q => Object.fromEntries(KEEP.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
// galloping back he looks back over his shoulder at Luvale's riders and goes down over the neck as the arrow lands ("Ow!"): HORSE_RIDING S6, horseRidingMoves.js:192-197 (glance3: 10 frames,
// headYaw 1.15, twist .42; R.duckKeys on the ride's extra). Over his LEFT shoulder (the test's is over his right): the lens that lands on him is on his left, so the turn keeps his face to it.
const F_ = 1 / FPS, T_GL = SH.hunt + .2, T_HIT = E.OW - .05, T_WAIT = SH.wait - .05;   // (B-28: he looks back at the horse-archer in `hunt`; B-41: his head leads his turn toward Sorrel's rout in `wait`)
const glanceB = s => { const k = sm(T_GL + 2 * F_, T_GL + 8 * F_, s) * (1 - sm(T_HIT - 4 * F_, T_HIT + 1 * F_, s)), k2 = sm(T_WAIT - .1, T_WAIT + .2, s) * (1 - sm(36.3, 36.75, s));
  return { headYaw: 1.15 * k - .55 * k2, twist: .42 * k - .15 * k2, headPitch: .05 * k }; };   // (k2: his head leads the turn to his right, toward the rout: BODY_ACTING, a head leads)
const duckB = s => sm(T_HIT - 3 * F_, T_HIT + 3 * F_, s) * (1 - sm(T_HIT + 9 * F_, T_HIT + 19 * F_, s));
// (B-28, the grips check: with both fists on the reins the board in his left went 2-11 cm into his arm, thigh, shin and, in the duck, his chest and head (I17-3 had left 4.1 cm). The reins knotted on the
//  neck, his right on the knot, and the shield arm out from his side clear of his leg: HORSE_RIDING's BOWARM (horseRidingMoves.js:212) with its hands 'knot', as the flashes of clips 18 and 21)
const SHIELD_OUT = { armL: [.42, -.6], elbowL: 1.0 };
// mode: 'out' (the walk out of the gate), 'hill' (Chariot Hill: the gallop, the arrow, the stand, the wheel), 'back' (the gallop home, down on the neck)
function haldorRide(t, mode) {
  tNow = t; const p = mode === 'back' ? pBack : mode === 'hill' ? pHill : outPath, st = p.at(t); hHa.pose(st);
  if (mode === 'out') { mHa.ride(st, { hands: 'knotR', path: p, extra: { ...keysOf(idle.haldor(t)), ...SHIELD_OUT, lean: -.08 } }); return; }
  if (mode === 'back') { mHa.ride(st, { hands: 'knotR', path: p, extra: { ...keysOf(idle.haldor(t)), ...SHIELD_OUT, lean: .3 } }); return; }
  const d = R.duckKeys(duckB(t), 1), g = glanceB(t), q = keysOf(idle.haldor(t)), go = min(1, (st.v ?? 0) / 8);
  mHa.ride(st, { hands: 'knotR', path: p, extra: { ...q, ...d, ...SHIELD_OUT, lean: .3 * go - .06 * (1 - go) + (d.lean ?? 0), twist: (d.twist ?? 0) + g.twist, headYaw: g.headYaw, headPitch: (d.headPitch ?? 0) + g.headPitch } });
}
// (B-41) the two standard-bearers in `out` (I17-11): the banner riders' seat and carry (I17-5; B-36's upright hold in the fist)
function bearersAt(t) { tNow = t; bearers.forEach((b, i) => { const st = pBe[i].at(t); hBe[i].pose(st); mBe[i].ride(st, { hands: 'left', path: pBe[i], extra: { ...keysOf(idle.haldor(t + 2 + i)), lean: -.04 } }); }); }
function lubAt(t) { tNow = t; luRiders.forEach((b, i) => { const st = pLub[i].at(t); hLu[i].pose(st); mLu[i].ride(st, { hands: 'left', path: pLub[i], extra: { ...keysOf(idle.haldor(t + i)), lean: .2 } }); }); }

// ================================================================== Sorrel's army (I17-6): instanced soldiers of the cast's own Sorrel kind; out beside him at his pace, then in flight back through the gate ahead of him
// (B-21 follow-up, the draws) the cast's templates come with the surface kit's floor light in their materials (an emissive copy of each texture, `surfaceFloor`); a part with a light of its
// own is not merged into the crowd's atlases (cineCrowd.js mergeableMat), so each template was 54 instanced parts, about 172 draws a frame. The floor is taken off the template's
// copies here and createSurfacedArmy puts it back on the crowd's merged materials (cineFigureSurface.js floorMaterials), as its doc asks ({ floor: false } templates)
const armyOf = async (makers, n, { keep = [], army = {}, mud = false } = {}) => {
  const templates = await Promise.all(makers), cached = new Map();
  for (const template of templates) {
    for (const k of ['shield', 'sword', 'weapon', 'bow', 'mace']) if (template.props?.[k] && !keep.includes(k)) template.props[k].visible = false;
    template.traverse(o => { if (!o.isMesh) return; const make = m => { const floor = !!m?.userData?.surfaceFloor; if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || (m.emissiveMap && !floor)) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = null; mat.roughnessMap = null; if (floor) { mat.emissive.set(0); mat.emissiveMap = null; mat.emissiveIntensity = 1; mat.userData = { ...mat.userData, surfaceFloor: false }; } cached.set(m, mat); } return cached.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const o of Object.values(template.props ?? {})) if (o?.parent === template.handR || o?.parent === template.handL) { const nm = Object.keys(template.props).find(k => template.props[k] === o); if (!keep.includes(nm)) o.visible = false; }
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === template.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    if (mud) mudLegs(template);
    poseFigure(template, {});
  }
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, ...army });
  return { army: a, templates, meshes };
};
// mud on the legs only (I14-2): the leg boxes' textures get brown blotches, thick below the knee, a few above (a canvas copy of each leg texture: the merged crowd mesh takes it, no draw call more)
function mudLegs(template) {
  const done = new Map(), legs = new Set(); for (const k of ['legL', 'legR', 'shinL', 'shinR']) if (template[k]) template[k].traverse(o => { if (o.isMesh) legs.add(o); });
  for (const o of legs) { const mats = [].concat(o.material), made = mats.map((m, mi) => { if (!m?.map?.image) return m; if (!done.has(m)) {
    const src = m.map.image, w = src.width || 16, h = src.height || 16, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(src, 0, 0); let s = 17;
    const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < Math.round(w * h / 9); i++) { const y = r() * h, low = y / h > .35 ? 1 : .25; if (r() > low) continue; const bw = 1 + Math.floor(r() * 3), bh = 1 + Math.floor(r() * 3); g.fillStyle = r() < .5 ? 'rgba(86,58,36,.9)' : 'rgba(58,40,26,.92)'; g.fillRect(Math.floor(r() * w), Math.floor(y), bw, bh); }
    const tex = m.map.clone(); tex.image = c; tex.needsUpdate = true; const mat = m.clone(); mat.map = tex; done.set(m, mat); } return done.get(m); }); o.material = Array.isArray(o.material) ? made : made[0]; }
}
const cullTo = (a, list, pad = 4) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const f of list) { if (f.x < x0) x0 = f.x; if (f.x > x1) x1 = f.x; if (f.z < z0) z0 = f.z; if (f.z > z1) z1 = f.z; }
  const any = list.length > 0, r = Math.hypot(x1 - x0, z1 - z0) / 2 + pad;
  for (const m of a.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set((x0 + x1) / 2, FG + 1.5, (z0 + z1) / 2); m.boundingSphere.radius = r + 3; }
};

// (B-21) three templates dealt by each man's key (CHARACTER_SURFACE S5, characterSurfaceFilm.js:83: no army of clones)
const sorrel = await armyOf([0, 1, 2].map(k => copy('sorrelSoldier0', () => EC.sorrelSoldier(k), `sor${k}`)), 40, { keep: ['sword', 'shield'] });
// (B-41) Qi's host (I17-12): the cast's azure swordsmen (qiSwordsman, three of them), made as Sorrel's
const qiHost = await armyOf([0, 1, 2].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), `qiH${k}`)), 40, { keep: ['sword', 'shield'] });
// (B-41) Luvale's riders: the cast's Luvale swordsmen on the game's horses at 1.42 (CROWD S7's horse army, crowdShotsFilm.js:147: a crowd per coat; 30 so no coat's crowd runs short)
const COATS = ['white', 'creamy', 'chestnut', 'brown', 'black', 'gray', 'darkbrown'];
const luCav = await armyOf([0, 1].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `luC${k}`)), 30, { keep: ['sword', 'shield'], army: { kind: 'horse', horses: ['chestnut', 'brown', 'gray'].map(c => () => gameHorse({ name: 'luCav ' + c, coat: COATS.indexOf(c), marking: 0, scale: 1.42 })) } });
const ARMIES = [sorrel, qiHost, luCav], drawArmy = (a, list) => { a.army.draw(list); cullTo(a, list); };
const noKnots = { share: 0, size: [4, 6], ahead: [0, 0] };                                                                   // crowdShotsFilm.js:161
// out (B-21, B-41; CROWD_SHOTS S10-S12, crowdShotsFilm.js:259-276): two columns three abreast on the road (CS.pathOf, CS.marching over AB.makeUnit), Qi's on the south file and Sorrel's on the
// north, their first ranks VAN_GAP behind Haldor at his walk; each man at his own step, his board carried up
const COL3 = (id, seed) => AB.makeUnit({ id, side: 'ally', rows: 7, cols: 3, anchor: [0, 0], facing: [-1, 0], spacing: 1.1, rowGap: 1.6, jitter: .1, seed, knots: noKnots });
const COL_Q = COL3('qiOut', 67), COL_S = COL3('sorOut', 61);
const roadAt = z => Camera.pathOf(Array.from({ length: 80 }, (_, i) => w2(-120 - 2 * i, z))), ROAD_Q = roadAt(ZQ), ROAD_S = roadAt(ZS), sAt = x => -120 - x;   // (s = metres from local x -120)
const outCol = (road, col, t) => Camera.marching(road, col, sAt(xOut(t)) - VAN_GAP, t, { y: FG, speed: VOUT, t0: T_OUT - 4 }).map(f => ({ ...f, y: FG, expr: 'angry' }));
// back (B-41): the ragged remains trail in behind him, Qi's and Sorrel's men in two loose files (CS.fleeing, CROWD_SHOTS S7: each his own heading, speed and look back; the walled road's narrow
// fan), at a stumble (3.6-5.2 m/s), the first of them 14 m behind him where the whip lands; nothing thrown down at Goldport, and no Luvale rider
const REM = (id, rows, cols, seed) => AB.makeUnit({ id, side: 'ally', rows, cols, anchor: [0, 0], facing: [1, 0], spacing: 1.3, rowGap: 2.6, jitter: .8, seed, knots: noKnots });
const REM_Q = REM('qiRem', 3, 3, 71), REM_S = REM('sorRem', 3, 2, 73), REM_V = 4.4;
const remList = (unit, z, t) => Camera.fleeing(unit, t, { from: T_BACK - 1, at: w2(bx(T_LAND) - 14 - REM_V * (T_LAND - T_BACK + 1), z), fan: .04, own: .03, weave: .3, speed: [3.6, 5.2], drops: 0, looks: .5, y: FG }).map(f => ({ ...f, y: FG, expr: 'fear' }));
// Chariot Hill's two camps (B-41): each host stands in its block facing west (CS.standing, crowdShotsFilm.js), and at its break each man turns and runs (I17-14): his own lag (0.1-0.5 s), the turn
// eased over 0.35 s (by his own side when it is half a circle), up to his speed in 0.5 s (his flight's clock tau = dt^2/2a, then dt - a/2), the first frame's step to his flight line faded
// out over the turn; from there he is CS.fleeing's man (crowdShotsFilm.js:227), some throwing down what they held (the army kit's drop) after 0.45 s
const CAMP = (id, seed) => AB.makeUnit({ id, side: 'ally', rows: 5, cols: 6, anchor: [0, 0], facing: [1, 0], spacing: 1.2, rowGap: 1.4, jitter: .25, seed, knots: noKnots });
const SOR_U = CAMP('sorCamp', 81), QI_U = CAMP('qiCamp', 83), T_BREAK = SH.hill + .2, T_FALL = SH.fall - .1;
const breakOf = (unit, at, t0, flee) => {
  const lag = unit.slots.map(s => .1 + .4 * hsh(s.seed, 5)), way = unit.slots.map(s => (hsh(s.seed, 6) < .5 ? -1 : 1)), ACC = .5, TURN = .35, F0 = Camera.fleeing(unit, t0, { from: t0, at, y: FL, ...flee });
  return t => { const stand = Camera.standing(unit, t, { y: FL, at }); return unit.slots.map((s, i) => { const h = hsh(s.seed, 7), st = { ...stand[i], yaw: stand[i].yaw + PI + .12 * sin(t * (1.1 + .7 * h) + 6.3 * h), headYaw: (stand[i].headYaw ?? 0) + .45 * sin(t * (.8 + .6 * h) + 3.1 * h), lean: .04 * sin(t * (1.3 + .5 * h) + 2 * h), expr: 'stern' }, dt = t - t0 - lag[i]; if (dt <= 0) return st;
    const tau = dt < ACC ? dt * dt / (2 * ACC) : dt - ACC / 2, f = Camera.fleeing(unit, t0 + tau, { from: t0, at, y: FL, ...flee })[i], k = sm(0, TURN, dt), kk = 1 - k;
    let dy = atan2(sin(f.yaw - st.yaw), cos(f.yaw - st.yaw)); if (Math.abs(dy) > 2.6) dy = way[i] * Math.abs(dy);
    return { ...f, x: f.x - (F0[i].x - st.x) * kk, z: f.z - (F0[i].z - st.z) * kk, yaw: st.yaw + dy * k, stride: f.stride * min(1, dt / ACC), drop: dt > .45 ? f.drop : undefined, expr: 'fear' }; }); };
};
const sorBreak = breakOf(SOR_U, h2(SOR_CAMP.x, SOR_CAMP.z), T_BREAK, { fan: .1, own: .05, weave: .3, speed: [5.6, 6.4], drops: .25, looks: .35 });
const qiBreak = breakOf(QI_U, h2(QI_CAMP.x, QI_CAMP.z), T_FALL, { fan: .06, own: .04, weave: .25, speed: [4.6, 5.4], drops: .1, looks: .5 });
// Luvale's riders (HORSE_RIDING; CROWD S7's horse, crowdShotsFilm.js:224-226 `riding`): two ranks of six from the west at the gallop (11.8 m/s), easing to 5.5 m/s as they ride over Sorrel's camp
// (cineArmyBattle.routeAt eases each key over 0.8 s); K_CAV, their PLANNED line, is what the rout's lens rides on (never a mean of the men, B-40). The two banner riders (I17-5) ride in the front
// rank in the places of its second slot from each end: those two slots are never drawn, so no rider comes or goes within a shot
const K_CAV = [[28.0, ...h2(74, 54.5)], [32.6, ...h2(128.4, 54.5)], [40.0, ...h2(169, 54.5)], [END + 3, ...h2(169 + 5.5 * (END + 3 - 40), 54.5)]];
const CAV_U = AB.makeUnit({ id: 'luCav', side: 'ally', kind: 'horse', rows: 2, cols: 6, anchor: [0, 0], facing: [1, 0], spacing: 2.2, rowGap: 3.6, jitter: .35, seed: 91, knots: noKnots });
const FRONT = CAV_U.slots.filter(s => Math.abs(s.back) < 1).sort((a, b) => a.right - b.right), LUB_SLOTS = [FRONT[1], FRONT[FRONT.length - 2]], LUB_IDS = new Set(LUB_SLOTS.map(s => s.id));
const cavList = t => Camera.riding(CAV_U, K_CAV, t, { y: FL, size: 1.42 }).filter(f => !LUB_IDS.has(f.id));
const pLub = LUB_SLOTS.map((s, i) => R.ridePath(Array.from({ length: 36 }, (_, k) => { const t = 28 + k * .4, r = AB.routeAt(K_CAV, t); return [t, r.x - s.back, r.z + s.right]; }), { horse: hLu[i], groundAt: () => FL, yaw0: EAST, phase: .3 + .4 * i }));
// Chariot Hill's banners (I17-11): Sorrel's three, staked a metre east of its block, go down one after another as it breaks (toppled east about the foot, a fall that gathers, 0.6 s: thrown down,
// and its men run over them); Qi's two stand before its block
const SOR_STAKE = [50.5, 53, 55.5].map(z => sets.staked(SOR_CAMP.x + 1, z, 'sorrel')), QI_STAKE = [35, 39.5].map(z => sets.staked(QI_CAMP.x - 7, z, 'qi')), STAKED = [...SOR_STAKE, ...QI_STAKE];
const bannersAt = t => SOR_STAKE.forEach((g, i) => { const k = lin(t, T_BREAK + .15 + .22 * i, T_BREAK + .75 + .22 * i); g.userData.fall(k * k); });

// ================================================================== the arrows (I17-7): archery's war arrows, each seated IN what it hits (seatArrow, the shield's and the cape's own boxes), then carried by the part
const localBox = obj => { obj.updateWorldMatrix(true, true); const inv = obj.matrixWorld.clone().invert(), box = new T.Box3(); obj.traverse(m => { if (m.isMesh && m.geometry) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))); } }); return { min: box.min.toArray(), max: box.max.toArray() }; };
const arrows = [];
function stickArrows() {
  bodiesAt(SH.back + 1.4, 'back'); const cape = haldor.props.cape;
  const mk = (part, box, local, dir) => { const a = AR.makeWarArrow(); scene.add(a); const aimed = part.localToWorld(V(...local)), d = V(...dir).normalize(), pos = aimed.clone().addScaledVector(d, -.5), st = AR.seatArrow(part, { box, inset: .04 }, pos, d, { len: .98, aimed, sink: .12 }); AR.placeArrow(a, pos, d); part.attach(a); arrows.push({ a, st }); };
  const cb = localBox(cape), sb = localBox(shield), mid = (b, i) => (b.min[i] + b.max[i]) / 2, face = (b, i, k) => b.min[i] + (b.max[i] - b.min[i]) * k;
  mk(cape, cb, [mid(cb, 0) - .1, face(cb, 1, .65), mid(cb, 2)], [.93, -.1, .3]); mk(cape, cb, [mid(cb, 0) + .12, face(cb, 1, .35), mid(cb, 2)], [.9, -.2, -.15]); mk(cape, cb, [mid(cb, 0), face(cb, 1, .8), mid(cb, 2)], [.95, 0, .2]);
  mk(shield, sb, [mid(sb, 0) - .12, mid(sb, 1) + .1, mid(sb, 2)], [.35, -.12, .9]); mk(shield, sb, [mid(sb, 0) + .1, mid(sb, 1) - .12, mid(sb, 2)], [.5, -.05, .85]);
}

// ================================================================== (B-28, OPPS-clip17 row 1) the horse-archer: HORSE_RIDING III `hunted`, by its calls (horseRidingMoves.js:177-189: the archery kit's archer on a mount (createArcher,
// the bow canted 46 degrees from the saddle), one shot with the beats { take: false, set: 8, hold: 9 }, the seat held steady round the release, the chest turned .5); mirrored: he is left-handed (the bow in his right
// fist), for Haldor is ahead on his right. The arrow is ARCHERY I `hit1`'s (archeryStory.js:32): IN the board, stuck in the shield's own box (archery's stick), on "Ow!"
const KH = AR.createArcher(hunter, { hand: 'L', root: scene, cant: 46 * PI / 180, pose: q => mHu.put(q) });
const REL_H = AR.releaseAt(SH.hunt + .5);   // (B-28 follow-up: at .6 the release fell on the last frame before the cut and the arrow was never seen leaving; at .5 it flies six frames in the side lens)
const hunterBody = s => { const st = pHu.at(s); hHu.pose(st); return mHu.keys(st, { hands: 'none', steady: sm(REL_H - 26 * F_, REL_H - 16 * F_, s) * (1 - sm(REL_H + 4 * F_, REL_H + 14 * F_, s)), path: pHu, extra: { twist: .5 } }); };   // (the test's hunter3, horseRidingMoves.js:181: hand 'L', twist .5; the kit sets his turn itself, so the target is put down his heading, see HU_OUT)
const SHB = localBox(shield), SHC = V((SHB.min[0] + SHB.max[0]) / 2, (SHB.min[1] + SHB.max[1]) / 2, (SHB.min[2] + SHB.max[2]) / 2);
const shieldAt = s => { tNow = s; haldorRide(s, 'hill'); haldor.updateMatrixWorld(true); return shield.localToWorld(SHC.clone()); };
const seqH = KH.shots([{ release: REL_H, time: T_HIT - REL_H, target: shieldAt, bodyAt: hunterBody, sink: .035, waiting: 0, beats: { take: false, set: 8, hold: 9 }, then: 'lower', name: 'clip 17: the horse-archer, into Haldor\'s shield',
  stick: { part: shield, box: SHB, poseAt: s => { tNow = s; haldorRide(s, 'hill'); }, sink: .035 } }]);
// (after the shot, from the cut to `back`, the bow carried out from his side as the test's hunterCarry (horseRidingMoves.js:212-214, :199): lowered on the follow-through it lay 7 cm in his forearm, the grips check)
const HU_BOWARM = { armL: [.62, -1.22], elbowL: 1.0 };   // (B-41: [.5, -.95] left the lower limb 4.8 cm in his shin and thigh as he swerves off after the shot; [.55, -1.12] still 1.6 cm in the thigh at 34.5: further out and forward)   // (B-28 follow-up: -.85 left the limb 1.6 cm in his shin at 30.9, the grips check)   // (the test's [.42, -.6] left the lower limb 4-8 cm in his shin on this smaller horse, the grips check: further out and a little forward)
const hunterCarry = t => { const st = pHu.at(t); hHu.pose(st); const q = mHu.keys(st, { hands: 'knot', path: pHu }); KH.carry({ ...q, ...HU_BOWARM }); R.finishSeat(hHu, hunter, q); };
const hunterAt = t => { tNow = t; if (t >= SH.ow) { seqH.arrowsAt(t); hunterCarry(t); } else seqH.at(t, hunterBody(t)); };
AR.solveShots([seqH]);   // (B-28: the test's call, horseRidingMoves.js:372: the aim and the flight solved before the shot plays; without it the bow never came up, looked at through the frames)
// ================================================================== faces (facial-acting S3 the court's frozen faces, S4 the fury)
const actors = { haldor, galen, hunter, ...Object.fromEntries(nobles.map((n, i) => [`noble${i}`, n])) };
const floorAt = (f, dx, dz) => () => V(f.position.x + dx, FH + .02, f.position.z + dz);
const toHunter = () => headOf(hunter), toRout = () => HP(152, FL + 1.4, 53);   // (B-41: the horse-archer; Sorrel's rout from where he stands)
const toGalen = () => headOf(galen), toHaldor = () => headOf(haldor), ahead = () => P(12, FH + 1.7, 32), gateAhead = () => P(-215, FG + 2.2, 32), gateBack = () => P(-130, FG + 2.2, 32);
const nbeats = nobles.flatMap((n, i) => { const em = ['grief', 'fear', 'doubt', 'neutral', 'alarm'][i], am = [.55, .6, .4, .3, .5][i], d = [[.3, .5], [-.2, .6], [.4, .4], [-.3, .3], [.2, .5]][i];
  return [{ who: `noble${i}`, t: 0, emotion: em, amount: am, look: floorAt(n, d[0], d[1]) }, { who: `noble${i}`, t: E.TH + 1.2, emotion: i === 2 ? 'fear' : em, amount: min(.8, am + .2), look: floorAt(n, -d[0], d[1]) }]; });
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'fury', galen: 'neutral', ...Object.fromEntries(nobles.map((n, i) => [`noble${i}`, ['grief', 'fear', 'doubt', 'neutral', 'alarm'][i]])) },
  beats: [
    ...nbeats,
    { who: 'haldor', t: 0, emotion: 'fury', amount: .85, look: ahead }, { who: 'haldor', t: E.TH, emotion: 'fury', amount: 1, look: () => AIM }, { who: 'haldor', t: E.TH + 1.4, emotion: 'shout', amount: .8, look: ahead },
    { who: 'haldor', t: E.WIPE + .5, emotion: 'fury', amount: .8, look: toGalen }, { who: 'haldor', t: E.HM + 7.0, emotion: 'shout', amount: 1, look: toGalen },
    { who: 'haldor', t: E.GA, emotion: 'contempt', amount: .6, look: toGalen }, { who: 'haldor', t: E.GA + 4.8, emotion: 'doubt', amount: .55, look: toGalen }, { who: 'haldor', t: E.GA + 6.9, emotion: 'alarm', amount: .45, look: toGalen }, { who: 'haldor', t: E.GA + 8.6, emotion: 'fury', amount: .6, look: toGalen },
    { who: 'haldor', t: E.HA - .3, emotion: 'smile', amount: .55, look: gateAhead }, { who: 'haldor', t: E.HA + 2.3, emotion: 'shout', amount: .95, look: gateAhead },
    { who: 'haldor', t: SH.hunt, emotion: 'alarm', amount: .9, look: toHunter }, { who: 'hunter', t: 0, emotion: 'fury', amount: .8, look: toHaldor }, { who: 'haldor', t: E.OW - .1, emotion: 'pain', amount: .95, look: toHunter },
    { who: 'haldor', t: E.OW + .9, emotion: 'surprise', amount: 1, look: toRout }, { who: 'haldor', t: SH.back, emotion: 'alarm', amount: .75, look: gateBack },
    { who: 'galen', t: E.GA - 1.0, emotion: 'resolve', amount: .4, look: toHaldor }, { who: 'galen', t: E.GA + 6.8, emotion: 'resolve', amount: .85, look: toHaldor },
  ],
  lines: [{ ...LINES[0], emotion: 'fury', amount: 1, after: 'fury' }, { ...LINES[1], emotion: 'resolve', amount: .7, after: 'resolve' }, { ...LINES[2], emotion: 'shout', amount: .85, after: 'smile' }, { ...LINES[3], emotion: 'alarm', amount: .9, after: 'surprise' }] });
const ALLN = nobles.map((n, i) => `noble${i}`);
const FACES = { ruin: [], galen2: ['galen'], door: ['haldor'], helmet: ['haldor'], court: ALLN.slice(0, 3), rage: ['haldor'], rage2: ['haldor', 'noble3', 'noble4'], rage3: ['haldor'], galen: ['galen'], two: ['galen', 'haldor'], out: ['haldor'],
  hill: [], rout: [], hunt: ['hunter', 'haldor'], ow: ['haldor'], wait: ['haldor'], fall: [], back: ['haldor'] };
// (B-21) the two-shot cheats both faces toward its lens (FACIAL_ACTING S3e, facialActingFilm.js:236: cheat { toward: the lens, by .35 })
const TWO_CAM = V(0, 0, 0);
function applyFaces(t, names) { const on = names.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true); face.apply(t, on, shotAt(t).name === 'two' ? { headShare: .22, cheat: { toward: TWO_CAM, by: .35 } } : { headShare: .22 }); }

// ================================================================== the scene's bodies (what each shot can see; the rest is hidden for that frame)
const GROUPS = { hall: [galen, ...nobles], gate: [hHa], bearers: [...hBe, ...bearers], lu: [...hLu, ...luRiders], hunter: [hHu, hunter], staked: STAKED };
const HILLW = ['gate', 'lu', 'staked'], HILLH = [...HILLW, 'hunter'];   // (B-41: the horse-archer from his own shot on; Luvale's riders never at Goldport)
const SHOW = { ruin: [], galen2: ['hall'], door: ['hall'], helmet: ['hall'], court: ['hall'], rage: ['hall'], rage2: ['hall'], rage3: ['hall'], galen: ['hall'], two: ['hall'], out: ['gate', 'bearers'], hill: HILLW, rout: HILLW, hunt: HILLH, ow: HILLH, wait: HILLH, fall: HILLH, back: ['gate'] };
const showFor = name => { const on = new Set(name === 'x' ? Object.keys(GROUPS) : SHOW[name] ?? []); for (const [g, list] of Object.entries(GROUPS)) for (const o of list) if (o) o.visible = on.has(g); };
const NEAR = { ruin: .3, galen2: .3, door: .4, helmet: .4, court: .5, rage: .3, rage2: .4, rage3: .3, galen: .3, two: .4, out: .5, hill: .5, rout: .5, hunt: .3, ow: .3, wait: .2, fall: .5, back: .4 };
const GATE = new Set(GATE_SHOTS), HILLS = new Set(HILL_SHOTS);
function bodiesAt(t, name) {
  { const nn = NEAR[name] ?? .5; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } }
  const gate = GATE.has(name), hill = HILLS.has(name); showFor('x'); tNow = t;
  shield.visible = gate || hill; for (const a of arrows) a.a.visible = name === 'back';   // (the five arrows are in his shield and cape coming home; at Chariot Hill only the archer's)
  if (name === 'back') { seqH.arrowsAt(t); haldorRide(t, 'back'); drawArmy(qiHost, remList(REM_Q, 31.2, t)); drawArmy(sorrel, remList(REM_S, 33.8, t)); drawArmy(luCav, []); }
  else if (gate) { seqH.hideArrows(); haldorRide(t, 'out'); bearersAt(t); drawArmy(qiHost, outCol(ROAD_Q, COL_Q, t)); drawArmy(sorrel, outCol(ROAD_S, COL_S, t)); drawArmy(luCav, []); }
  else if (hill) { if (name === 'hill' || name === 'rout') seqH.hideArrows(); else hunterAt(t); haldorRide(t, 'hill'); lubAt(t); bannersAt(t); drawArmy(sorrel, sorBreak(t)); drawArmy(qiHost, qiBreak(t)); drawArmy(luCav, cavList(t)); }
  else { seqH.hideArrows(); haldorHall(t); galenAt(t); nobles.forEach((n, i) => nobleAt(i, t)); for (const a of ARMIES) drawArmy(a, []); }
  helmetAt(t, gate || hill); showFor(name);
  for (const a of ARMIES) for (const m of a.meshes) { m.userData.cs ??= m.castShadow; m.castShadow = false; }
}
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const DS = await doorScene({ cast: DC, scene, act, place: at, at: SH.ruin, len: 1.5 });
const directors = { hall: t => { const n = shotAt(t).name; if (n === 'ruin') { DS.pose(t); return; } DS.off(); bodiesAt(t, n); applyFaces(t, FACES[n] ?? []); }, gate: t => { const n = shotAt(t).name; bodiesAt(t, n); applyFaces(t, FACES[n] ?? []); },
  hill: t => { const n = shotAt(t).name; bodiesAt(t, n); applyFaces(t, FACES[n] ?? []); } };
stickArrows();

// ================================================================== the lenses (B-21, the skills fix: every lens is the camera kit's; SKILL_CALLS rule 2)
// The frames are frameFor / framedShot (cameraShotsFilm.js:326-379); every hold moves at the CAMERA test's rates (a close-up 8% a second, :379; a two-shot 9%; a medium .05, :366);
// the focus is on the eyes (cineFaceAct eyePoint), by Camera.fewSharp (crowdShotsFilm.js:320-346, as clips 12 and 16 now do) or the test's rack (cameraShotsFilm.js:347).
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const eyesOf = f => { f.updateMatrixWorld(true); return eyePoint(f, V(0, 0, 0)); };
const few = (cam, figs, o) => (t, k) => Camera.fewSharp(cam(t, k), figs.filter(f => f.visible).map(eyesOf), o);
const endOf = name => { const i = SHOTS.findIndex(s => s.name === name); return SHOTS[i + 1]?.at ?? END; };
// a held close-up that pushes in at `rate` while the head stays where frameFor puts it: two framed keys, the second `rate` a second bigger (cameraShotsFilm.js:358, HERO_KEYS: the size grows key to key)
const grow = (name, subj, o, rate = .08) => framedShot({ pose: t => bodiesAt(t, name), subject: subj, ease: false, keys: [{ t: SH[name], ...o }, { t: endOf(name), ...o, size: o.size * (1 + rate * (endOf(name) - SH[name])) }] });
const face1 = (name, fig, o, behind = 6) => few(grow(name, fig, { ...shotKind('closeUp'), ...o }), [fig], { behind });
// door: he storms in; the lens backs before him, a key every 7 frames, each framed on his pose (cameraShotsFilm.js:326 closeOnRun), the size going from the room to him (:358 HERO_KEYS)
const DOOR_KEYS = Array.from({ length: 11 }, (_, i) => ({ t: SH.door + 7 * i / FPS, size: .55 + .4 * min(1, 7 * i / 69), height: 'knee', side: 'frontLeft', tilt: 5, fov: 46, x: .1 }));
// helmet: framed on the wind-up and on the release with the helmet's landing inside (frameFor `also`), a push of .05 (cameraShotsFilm.js:366 snap); the throw and the landing both sharp
const HELM_KEY = { size: .7, height: .8, side: -23, fov: 44, also: [AIM] };
// two: the test's two-shot (cameraShotsFilm.js:347 watch): both from under the chins, then a second key on Haldor alone as his answer comes onto his face, the focus pulled from Galen to him in
// 12 frames before it; the first key on the pair's south side, square to the line between them (they face each other: frameFor's `facing`), the second on his own front-left
const T_ANS = E.GA + 6.6;                                       // (his alarm at E.GA + 6.9: the lens arrives on him as it comes)
// the gate: ONE key both gate shots start on, so "the exact same gate" reads twice (B-21 lead: the same framing on the first key of out and of back); after it the lens moves
const GATE_KEY = { pos: at(-199, FG + 1.8, 25.5), look: at(-172, FG + 2.5, 32.0), fov: 54, roll: 0 };
bodiesAt(SH.out + 2, 'out'); const EYE_H = eyesOf(haldor).y - FG, HEAD_H = EYE_H + .2;   // (his eyes and the top of his head above the road, in the saddle)
const hAt = p => t => { const s = p.at(t); return { x: s.x, z: s.z }; };
// out (CROWD_SHOTS S10-S12, crowdShotsFilm.js:348-351): from the gate key a flight up and back over the column as it comes out, then craneInto down to Haldor at its head, the lens backing
// before him (the test's close: 4.7 m ahead, .9 m to the side, giving ground .45 m/s slower than he comes, fov 40, roll -2), fewLens on him with the rank behind soft (behind VAN_GAP - .5), f/9 opening as it comes down
const outHigh = Camera.flight([{ t: SH.out, ...GATE_KEY }, { t: SH.out + 1.5, pos: at(-201, FG + 4.4, 24.4), look: at(-177, FG + 2.0, 32), fov: 50, roll: 0 }, { t: SH.out + 3.0, pos: at(-203, FG + 7.6, 24.0), look: at(-181, FG + 1.4, 32), fov: 46, roll: 0 }]);
const outClose = travelCam(hAt(outPath), { side: 1, dist: 0, height: EYE_H - .17, ground: FG, lookUp: EYE_H, ahead: 4.7, gain: -.45, aim: 1, from: SH.out, fov: 40, tilt: 0 });   // (B-41 r2: dist 0, square before him: .9 m to his right hid Sorrel's column behind him)   // (the tilt sweep, 2026-12-15: level; a tilt only on battle action or a raging, shouted line)
const outCrane = Camera.craneInto(outHigh, outClose, { from: SH.out + 2.3, to: SH.out + 3.9 });
// (B-41: T_LAND, where the whip back lands on the gate key, is set with his ride home)
// back (CROWD_SHOTS S8-S9, crowdShotsFilm.js:340-346): the cut LANDS on his face (frameFor size 2.5, frontLeft, tilt 8, fov 30: crowdShotsFilm.js:341; at his eyes' height, over the horse's
// head) and holds 22 frames on the arrows, whips out to the gate key, then cranes onto HORSE_RIDING S4's gallop lens beside him (horseRidingMoves.js:509: 2.6 head-heights off, .37 up, looking at
// .53, fov 33, half a length ahead), fewLens behind 8 (crowdShotsFilm.js:346): Luvale's riders on his heels the soft band behind him
const backWide = Camera.flight([{ t: T_LAND, ...GATE_KEY }, { t: T_LAND + 1.0, pos: at(-197.5, FG + 2.2, 25.2), look: at(-176, FG + 2.4, 32), fov: 50, roll: 0 }]);
// (B-21 follow-up) HORSE S4's beside lens stood in the gate's 9 m of wall from 32.2 to 33.2 as he rode through it (and drawn in clear of it, it saw only his horse's head): the tail is
// a travelCam from ahead on the road instead (`aim: 1`, cineShots.js:258, as clip 20's gate2/gate3, I20-6), Luvale's riders behind him in the same frame; I17-9
const backBeside0 = travelCam(hAt(pBack), { side: -1, dist: .6 * HEAD_H, height: .5 * HEAD_H, ground: FG, lookUp: .6 * HEAD_H, fov: 34, ahead: 9, aim: 1, gain: -.5, from: T_LAND + 1.75 });
// (B-21 follow-up) the HORSE lens as copied wherever nothing stands between it and him; as he rides through the gate its 9 m of wall stood there for about a second (33.0: the wall,
// his horse's head and no Haldor), so the lens comes in along its own line to the nearest place clear of the wall, the nearest over the 0.3 s either side so it eases in and out
const SOLIDS = new Set(['BLUE_CARPET', 'TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'OAK_LEAVES', 'WATER', 'LAVA', 'DARK_OAK_FENCE', 'OAK_FENCE', 'VINE', 'IRON_BARS', 'GLASS'].map(k => BLOCKS[k]).filter(Boolean));
const blockedAt = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return !!id && !SOLIDS.has(id) && !K.isPlant(id); };
const clearShare = (pos, to) => { const n = Math.ceil(pos.distanceTo(to) / .25); let s = 1;
  for (let i = 0; i <= n; i++) { const p = pos.clone().lerp(to, i / n); if (blockedAt(p.x, p.y, p.z) || blockedAt(p.x, p.y + .4, p.z)) s = Math.min(s, 1 - i / n); }
  return s >= 1 ? 1 : Math.max(.12, s - .08); };
const backBeside = t => { let s = 1; for (let k = -3; k <= 3; k++) { const c = backBeside0(t + k * .1); s = Math.min(s, clearShare(c.pos, c.look)); }
  const c = backBeside0(t); if (s < 1) c.pos.lerp(c.look, 1 - s); return c; };
const backCrane = Camera.craneInto(backWide, backBeside, { from: T_LAND + .45, to: T_LAND + 1.75 });
// (B-41) the whip-pans: a shot's last 6 frames pan away 60 degrees, fastest on its last; the next arrives by whipIn (cineShots.js:270, 8 frames, fastest on its first), turning the same way
const WHIP_OUT = 6 / FPS;
const whipOut = (cam, end, pan = 60) => Object.assign((t, k) => { const c = cam(t, k), u = (t - (end - WHIP_OUT)) / WHIP_OUT; if (u <= 0) return c;
  const off = c.look.clone().sub(c.pos).applyAxisAngle(V(0, 1, 0), pan * PI / 180 * min(1, u) ** 3); return { ...c, look: c.pos.clone().add(off) }; }, { whip: { from: end - WHIP_OUT, to: end } });
const backWhip = whipIn(backCrane, { at: SH.back, frames: 8, pan: -55 });   // (B-41: lands on the gate key out opened on)
const deepToFew = (c, focus, behind, a, b, t, o = {}) => { const f = Camera.fewLens(c, focus, { behind, ...o }), k = sm(a, b, t); return { ...c, lens: { fstop: +exp(log(9) + (log(f.lens.fstop) - log(9)) * k).toFixed(2), focus: f.lens.focus } }; };   // crowdShotsFilm.js:349-351
const CAMS = {
  door: few(framedShot({ pose: t => bodiesAt(t, 'door'), subject: haldor, ease: false, keys: DOOR_KEYS }), [haldor], { behind: 6 }),
  helmet: (() => { const c = snapZoom(pushIn(framedShot({ pose: t => bodiesAt(t, 'helmet'), subject: haldor, keys: [{ t: E.TH, ...HELM_KEY }, { t: mTh.release, ...HELM_KEY, size: .78 }] }), { from: SH.helmet, rate: .05 }), { at: SH.helmet + 10 / FPS, by: .15, frames: 2 });   // (parity round: CAMERA `snap`'s snap zoom, 15% in 2 frames 10 frames in, cameraShotsFilm.js:363)
    return (t, k) => Camera.fewSharp(c(t, k), [eyesOf(haldor), AIM.clone()], { behind: 6 }); })(),
  // court: the CAMERA test's line-up (cameraShotsFilm.js:331 `line`: lineUp from the shin, a dolly of .65 m/s), on the two nearest the lens, from their left (Haldor stays out of it)
  court: few(truck(framedShot({ pose: t => bodiesAt(t, 'court'), subject: [nobles[0], nobles[1]], keys: [{ t: SH.court + .3, ...shotKind('lineUp'), side: 'frontLeft' }] }), { from: SH.court, across: .65 }), [nobles[0], nobles[1]], { behind: 6 }),
  rage: face1('rage', haldor, { size: 1.3, side: 'frontLeft', height: 'chest', tilt: 0 }),
  rage2: face1('rage2', haldor, { size: .75, side: 'frontRight', height: 'chest', tilt: 0 }, 5),
  rage3: face1('rage3', haldor, { size: 1.0, side: 'front', height: 'chest', tilt: 0 }),
  galen: face1('galen', galen, { size: 1.2, side: 'frontLeft', height: 'chest', tilt: 0, headroom: .2 }),
  galen2: face1('galen2', galen, { size: 1.2, side: 'frontLeft', height: 'chest', tilt: 0, headroom: .2 }),   // (B-33: his lens again after the door's cutaway)
  ruin: t => DS.cam(t),   // (headroom: his hat is over the head's box)
  two: (() => { const fr = framedShot({ pose: t => bodiesAt(t, 'two'), subject: t => (t > SH.two + 1 ? haldor : [galen, haldor]), keys: [{ t: SH.two, ...shotKind('twoShot'), size: 1.3, facing: PAIR, x: .05, margin: .08 }, { t: T_ANS, ...shotKind('twoShot'), size: 1.4, side: 'frontLeft', x: -.15 }] });
    TWO_CAM.copy(fr(SH.two).pos);
    const c = rackFocus(pushIn(fr, { from: T_ANS, rate: .05 }), { from: () => eyesOf(galen), to: () => eyesOf(haldor), at: T_ANS - .45, frames: 12, fstop: 1.2 });
    return (t, k) => { const o = c(t, k); TWO_CAM.copy(o.pos); return o; }; })(),
  out: whipOut(t => { const c = outCrane(t); return deepToFew(c, eyesOf(haldor), VAN_GAP - .5, SH.out + 2.3, SH.out + 3.1, t, { min: .12 }); }, SH.hill),
};
// (B-28, OPPS-clip17 row 1: HORSE_RIDING III `hunted` by its numbers, horseRidingMoves.js:517: over the hunter, 1.16 of his seated height behind him and at his head less 0.1 m, half his side-gap out; looking 14 m
// ahead at 0.61 of the hunted's seated height and half the gap the other way; 40 degrees)
const MHU = (() => { try { return R.mountMeasure(hHu); } catch { return null; } })(), MHH = (() => { try { return R.mountMeasure(hHa); } catch { return null; } })(), HN = MHU?.head ?? 3.0, HYH = MHH?.head ?? 3.2;
// (B-28 follow-up, 2026-12-14, the coordinator: from behind the draw read as a back and a white blob) HORSE_RIDING III `drawn` by its numbers (horseRidingMoves.js:519): a travelCam beside the archer on his
// bow side (side -1), 2.2 m out and 4.2 m ahead, at his eyes less 0.8 m, looking at him (aim 1) at his eyes less 0.4 m, 36 degrees: the bow drawn, the release and the arrow leaving him, side on
const MHR = (() => { try { return R.mountMeasure(hHu, hunter); } catch { return MHU; } })(), HU_EYES = MHR?.eyes ?? 2.4;
CAMS.hunt = (() => { const c = travelCam(hAt(pHu), { side: -1, dist: 2.2, height: HU_EYES - .8, ground: FG, lookUp: HU_EYES - .4, fov: 36, ahead: 4.2, aim: 1, gain: 0, from: SH.hunt }); return t => deep(c(t)); })();
// (B-41) Chariot Hill's lenses
// hill: the whip lands on a wide from the south over the wheat: both camps across the frame, Luvale's riders coming in from the west; the look drifts with them
const hillBase = t => { const u = lin(t, SH.hill, SH.rout), s = sm(0, 1, u); return { pos: HP(141 - 1.2 * u, FL + 8.5, 17), look: HP(lerp(127, 138, s), FL + 1.2, 49), fov: 50, roll: 0 }; };
CAMS.hill = (() => { const c = whipIn(hillBase, { at: SH.hill, frames: 8, pan: -55 }); return Object.assign(t => deep(c(t)), { whip: c.whip }); })();
// rout: CROWD S7 'chaseOver' (crowdShotsFilm.js:339-340): over the riders from behind, overtaking them, on their PLANNED line (K_CAV through cineArmyBattle.routeAt), the rout ahead; deepLens ahead of them
const cavAt = t => { const r = AB.routeAt(K_CAV, t); return { x: r.x, z: r.z, dir: [1, 0] }; };
const routOver = Camera.overTheMass(cavAt, { at: SH.rout, len: SH.hunt - SH.rout, back: [15, 6], up: [10, 7], side: [6, 3], ahead: [26, 30], lookY: [1.2, 1.3], fov: 46, roll: [4, -2], ground: FL });
CAMS.rout = t => { const r = cavAt(t), c = routOver(t); return Camera.deepLens(c, c.pos.distanceTo(V(r.x + 26, FL + 1, r.z - 1)), 6); };
// ow: before him on his left (the shield's side), at his eyes, travelling with him (travelCam: the gait's bounce never reaches the lens); the shield, the arrow in it and his face
CAMS.ow = few(travelCam(hAt(pHill), { side: -1, dist: 2.3, height: EYE_H - .45, ground: FL, lookUp: EYE_H - .75, ahead: 3.6, gain: 0, aim: 1, from: SH.ow, fov: 40 }), [haldor], { behind: 5 });
// wait: over his shoulder: a still lens 4.7 m behind where he comes to stand facing the rout, 1.3 m over his eyes (the sight line passes over Luvale's riders' heads), looking down Sorrel's rout
// (its PLANNED middle: the camp's front run at the men's mean 6 m/s from the break); he turns into the frame's left; the rout sharp, his head soft; a push of 3% a second
const routMid = t => HP(SOR_CAMP.x + 6 * max(0, t - T_BREAK - .55), FL + 1.3, SOR_CAMP.z + .5);
const WAIT_POS = HP(129.6, FL + EYE_H + 1.3, 37.3);
CAMS.wait = t => { const look = routMid(t).add(V(0, .7, 0)), fov = 40 / (1 + .03 * max(0, t - SH.wait)); return Camera.fewLens({ pos: WAIT_POS.clone(), look, fov, roll: 0 }, routMid(t), { behind: 14 }); };
// fall: a wide from the south-west: Qi's host turns and falls back east, Haldor wheels round after it; the look drifts with them; its last 6 frames whip away to Goldport
CAMS.fall = whipOut(t => { const u = sm(SH.fall, SH.back, t); return deep({ pos: HP(138, FL + 7, 22), look: HP(lerp(152, 160, u), FL + .8, 40.5), fov: 50, roll: 0 }); }, SH.back);
CAMS.back = Object.assign(t => deepToFew(backWhip(t), eyesOf(haldor), 8, T_LAND + .45, T_LAND + 1.4, t), { whip: backWhip.whip });
const QS = new URLSearchParams(location.search);
const OV = Object.fromEntries((QS.get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));
for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
const shots = SHOTS.map(shot => { const c = CAMS[shot.name]; return { ...shot, cam: Object.assign((t, k) => { const o = c(t, k); return o.lens ? o : deep(o); }, c.whip ? { whip: c.whip } : {}) }; });   // (B-41: every whip's window kept)
const SUBJ = { ruin: () => DS.subject(), galen2: [galen], hunt: [hunter, haldor], door: [haldor], helmet: [haldor], court: nobles.slice(0, 3), rage: [haldor], rage2: [haldor], rage3: [haldor], galen: [galen], two: [galen, haldor], out: [haldor], hill: [haldor], rout: [haldor], ow: [haldor], wait: [haldor], fall: [haldor], back: [haldor] };
const CLOSE = ['rage', 'rage2', 'rage3', 'galen', 'galen2', 'two', 'court'];
const EXPO = { ruin: 1.0, galen2: .75, door: .8, helmet: .8, court: .75, rage: .75, rage2: .6, rage3: .75, galen: .75, two: .45, out: 1.0, hill: 1.0, rout: 1.0, hunt: 1.0, ow: 1.0, wait: 1.0, fall: 1.0, back: 1.0 };
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', subject: SUBJ[sh.name], sources: SHOW[sh.name][0] === 'hall' ? sets.lightSources : [], close: CLOSE.includes(sh.name), exposure: EXPO[sh.name] } })));

compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1717, ...MIX, ...opts });
await director.mount({ shots: litShots, light: (site, t) => { const n = shotAt(t).name; sets.light(site, t, n, n === 'ruin' ? DOOR_KEY : null); }, directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (brokenFilmEp2's, for the figures: the throne hall's pillars, dais and walls, the gate's arch and towers): a figure's box, shrunk by an eighth, must hold no solid block's centre
const PASS = new Set(['BLUE_CARPET', 'TORCH', 'WALL_TORCH', 'LANTERN', 'SHORT_GRASS', 'TALL_GRASS', 'POPPY', 'DANDELION', 'OAK_LEAVES', 'WATER', 'LAVA', 'DARK_OAK_FENCE', 'OAK_FENCE', 'VINE', 'IRON_BARS', 'GLASS'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
// Haldor and the nobles, Galen and Haldor stand within a stride of each other only as the story places them; nothing is allowed through anything.
if (window.__scenery) window.__scenery.placeOfShot = x => (HILLS.has(typeof x === 'number' ? shotAt(x).name : x?.name ?? x) ? 'luvale' : 'qi');   // (B-41: Chariot Hill is Luvale's)   // (episode 1's SCENE_LIGHT has a 'hall' scene whose place is the citadel: this clip's 'hall' is Goldport's own; without this the scenery check labels the lens 'citadel')
Object.assign(window.pilot, { checkSolids: checkBlocks, solidsAllow: [], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, at, sets, haldor, galen, nobles, luRiders, bearers, hunter, helmet, shield, hHa, hLu, hHu, hBe, sorrel, qiHost, luCav, STAKED, pHill, pHu, K_CAV, arrows, skin, mTh, mWipe, AIM, bodiesAt, poseAt: t => directors.hall(t) } });
