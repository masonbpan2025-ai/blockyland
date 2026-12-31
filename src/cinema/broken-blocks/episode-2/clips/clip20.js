import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, frameFor, shotKind, twoSharp, framedShot, truck, travelCam, rackFocus } from '../../../cineShots.js';
import { faceScript, eyePoint } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as S from '../../../cineSwordFight.js';
import * as R from '../../../cineRide.js';
import { route } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { wristFists } from '../../../ironFigure.js';
import { createMinecraftSword } from '../../../minecraftWeapons.js';
import { createPockets, windowsOf, checkWindows } from '../../../cinePocket.js';
import { BLOCKS } from '../../../../blocks.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { skinMarks, HALDOR_BRUISE_FADED, HALDOR_SWEAT } from './faceMarks.js';
import { mixClip } from './sound.js';
import { makeSets, F, FG } from './clip20/sets.js';
import { E, END, FPS, FRAMES, LINES, LABELS, S as SH, SHOTS, PLACE, placeOf } from './clip20/timeline.js';
import { MIX, makeSound } from './clip20/sound.js';
import { realmsCast, realmShots, REALM_SHOTS, HOLDS } from './clip20/realms.js';
import { fieldCast } from './flashes/field.js';
import { fieldWorld, FIELD_KEY } from './clip20/field.js';
import { kestrelHost } from './clip19/war.js';
import { DAGGER, dressDagger, daggerGlint } from './clip19/dagger.js';   // (B-36b: Corin's dagger is clip 19's, bronze with the light edge)
import { kestrelHeight, G0 } from '../sets.js';
export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 20 (IV.2-IV.3), REBUILT 2026-12-15 for B-36 (the user: after he is forced to sign, Haldor goes back in anger; the talk with Galen is in Goldport and shown with scenes; flags held in the hand, never floating). Clip 19's last frame (Corin's dagger under Haldor's
// chin, Qi's three guards drawn, Qi's treaty and seal on the altar), then: Lucian lays the second sheet (Luvale's fields back to Luvale), Corin: "Now seal it." (co-seal), Haldor's LEFT hand takes Qi's seal from the first sheet and, shaking, stamps the second (arm-gestures pickUp
// and putDown, clip 18's stamp, I18-1); Corin lowers the blade and steps back into Luvale's ranks; Haldor scrambles behind Bors's board clutching his throat and sees Luvale's guard and her host below; "Back to Goldport. NOW!" (ha-storm), purple with rage he strides off the hill and
// Qi's company rides home (HORSE_RIDING S4's beside lens, a close from ahead); Goldport's war room (clip 10's room): he paces before the carved map (ha-renege3: "A promise made at knifepoint doesn't count! ..."), cutting away to the knife at his throat and to Qi's swordsmen guarding
// the banner in Luvale's wheat; Galen steps squarely between him and the messenger (ga-ke), the cutaways the wheat, the rulers of Jin, Qin and Chu hearing it and turning cold, the carved map with Qi alone; the silence of 3 s at most is faces (his hand to his throat, Galen's eyes, the map), he slams
// the deeds (I20-1) on the war table (ha-ke-give), the messenger gallops out of the gate with them, Qi's banner comes up out of Luvale's wheat and its swordsmen march off, and the envoys ride in under their banners, EACH IN ITS RIDER'S FIST: the banner is a grip group whose origin is the fist (clip20/sets.js banner).
const sets = await makeSets();
const { stage, scene, atK, atG } = sets;
const { PI, sin, cos, min, max, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...atK(x, y, z)), PG = (x, y, z) => V(...atG(x, y, z));       // Kestrel's coordinates / Goldport's (the war room's hall coordinates, the gate's road)
const EAST = -PI / 2, WEST = PI / 2, SOUTH = PI;
const w2 = (x, z) => { const p = atK(x, 0, z); return [p[0], p[2]]; }, h2 = (x, z) => { const p = atG(x, 0, z); return [p[0], p[2]]; };
const yawTo = (a, b) => Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]));
const yawFrom = (dx, dz) => Math.atan2(-dx, -dz);
const sm = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const TOP = sets.TABLE.top, FW = sets.F;
const endOf = name => { const i = SHOTS.findIndex(s => s.name === name); return SHOTS[i + 1]?.at ?? END; };

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, galen, bors, lucian, corin] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('galen', { name: 'galen' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
const qg = await Promise.all([1, 2, 3].map((k, i) => copy('qiSwordsman0', () => EC.qiSwordsman(k), `qg${i}`)));
const lg = await Promise.all([0, 1, 2, 3, 4, 5].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `lg${k}`)));
const ENVOY_C = ['#5a8a3a', '#7a4a9a', '#c9742a'], BANNER = [[0x5a8a3a, 0xf2f0e4], [0x7a4a9a, 0xf2f0e4], [0xc9742a, 0xf2f0e4]];
const env = await Promise.all([2, 3, 4].map((k, i) => copy('courier0', () => EC.envoy(k, ENVOY_C[i]), `env${i}`)));
const msg = await copy('courier0', () => EC.courier(1), 'messenger');
const hostFoot = await Promise.all([copy('luSwordsman0', () => EC.luSwordsman(1), 'hostLu0'), copy('luShield0', () => EC.luShield(1), 'hostLu1')]);
const OFF = ['sword', 'weapon', 'bow', 'shield', 'mace', 'stick', 'staff', 'spear', 'tip', 'crop'];
const kestrelCast = [haldor, galen, bors, lucian, corin, ...qg, ...lg], riders = [...env, msg];
const everyone = [...kestrelCast, ...riders];
for (const f of everyone) { for (const k of OFF) if (f.props?.[k] && !(f === bors && k === 'shield')) f.props[k].visible = false; for (const o of Object.values(f.props ?? {})) if (o && o.parent && (o.parent === f.handR || o.parent === f.handL) && o !== f.props.helmet && o !== bors.props.shield) o.visible = false; }
// the swords (clip 19's armWith): Corin's short dagger (hidden: no scabbard) and the guards' iron swords; each in the fist from the first frame (clip 19's last frame has them drawn)
async function armWith(f, item, length, { hidden = false, tint = null, metalness = null, roughness = null } = {}) {
  for (const k of ['sword', 'weapon', 'spear']) if (f.props?.[k]) { f.props[k].parent?.remove(f.props[k]); delete f.props[k]; }
  const sw = await createMinecraftSword(f.handR, item, { length, depth: .062, ...(metalness != null ? { metalness } : {}), ...(roughness != null ? { roughness } : {}) });
  if (tint != null) dressDagger(sw);
  const pommel = new T.Object3D(); pommel.name = 'PommelGrip'; pommel.position.set(0, -.12, 0); sw.add(pommel); sw.userData.pommelGrip = pommel;
  sw.userData.mcSword = true; sw.userData.hold = 'upright'; f.props.sword = sw; f.props.weapon = sw; const tip = new T.Object3D(); tip.position.y = length; sw.add(tip); f.props.tip = tip;
  A.gripAtGuard(sw); wristFists(f); f.userData.hold = null; sw.visible = true;
  const home = { pos: sw.position.clone(), quat: sw.quaternion.clone() }, hip = { pos: V(.17, -.06, .01), rot: new T.Euler(PI, 0, 0) };
  const h = Math.max(.2, length - .22), sh = new T.Mesh(new T.BoxGeometry(.07, h, .06), new T.MeshStandardMaterial({ color: 0x2a1c12, roughness: .8 }));
  sh.position.set(hip.pos.x, hip.pos.y - .22 - h / 2, hip.pos.z); if (!hidden) f.legR.add(sh);
  const st = { sw, tip, sheathed: null, glint(k) { daggerGlint(sw, k); }, set(on) { if (on === st.sheathed) return; st.sheathed = on; if (hidden) { sw.visible = !on; return; }
    if (on) { f.legR.add(sw); sw.position.copy(hip.pos); sw.rotation.copy(hip.rot); } else { f.handR.add(sw); sw.position.copy(home.pos); sw.quaternion.copy(home.quat); } } };
  st.set(false); return st;
}
const [swC, ...swQ] = await Promise.all([armWith(corin, DAGGER.item, DAGGER.length, { hidden: true, tint: DAGGER.tint, metalness: DAGGER.metalness, roughness: DAGGER.roughness }), ...qg.map(f => armWith(f, 'iron_sword', .98))]);
const skin = skinMarks(haldor);
// Haldor's face: the faded bruise and sweat as clip 19 leaves them; from the host's sight the blood in it (the user: "purple with rage": skin pixels, faceMarks.js's way), pale again when Galen has struck him
const FLUSH = [[0, 1, '#8c3a78'], [1, 1, '#923e7c'], [2, 1, '#8c3a78'], [3, 1, '#923e7c'], [4, 1, '#8c3a78'], [5, 1, '#923e7c'], [6, 1, '#8c3a78'], [7, 1, '#923e7c'], [0, 2, '#903c7a'], [1, 2, '#963f80'], [6, 2, '#963f80'], [7, 2, '#903c7a'],
  [0, 4, '#963f80'], [1, 4, '#8c3a78'], [6, 4, '#8c3a78'], [7, 4, '#963f80'], [0, 5, '#903c7a'], [1, 5, '#963f80'], [6, 5, '#963f80'], [7, 5, '#903c7a']];
const skinAt = (t, flash = false) => { const sweat = HALDOR_SWEAT.slice(0, 6), rage = !flash && t >= SH.host + 1.0 && t < SH.h2 + .2;
  return skin.show(rage ? [...HALDOR_BRUISE_FADED, ...FLUSH, ...HALDOR_SWEAT.slice(0, 2)] : [...HALDOR_BRUISE_FADED, ...(t >= SH.fld1 + 2 ? sweat.slice(0, 3) : sweat)]); };
const FC = await fieldCast();
const GC = await realmsCast();
const cast = [...everyone, ...FC.list, ...GC.list];
const story = { id: 'broken-blocks-2-clip20', subsEndAtCut: true, title: '柯', englishTitle: 'The kept word', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: SH.slam + .6, duration: END, fps: FPS, lines: LINES, labels: LABELS };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const REST = A.addPose(A.POSES.restStand, { lean: .02, spine: .02, headPitch: .02 });
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const live = (seed, base, energy = .04) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const heightOf = f => (f.height ?? 2) * (f.baseScale ?? 1);
const H_REST = A.addPose(REST, { lean: -.03, spine: -.04, headPitch: .06 }), HERO = A.POSES.heroStand;
const PUFFED = A.addPose(H_REST, { lean: HERO.lean - .05, spine: -.08, tilt: HERO.tilt * .5, headPitch: .1 });      // clip 19's: his chest out
const idle = { haldor: live(91, H_REST, .02), haldorW: live(191, A.addPose(REST, { lean: -.02, spine: -.02, headPitch: .02 }), .03), galen: live(92, REST, .015), bors: live(93, REST, .02), lucian: live(94, REST, .02), corin: live(95, REST, .012), msg: live(197, REST, .012),
  qg: qg.map((_, i) => live(96 + i, REST, .02)), lg: lg.map((_, i) => live(99 + i, REST, .02)) };
let tNow = 0;

// ================================================================== Kestrel: where they are (clip 19's last frame, then the forced seal)
const HAL0 = { x: 2.3, z: 3.3 }, COR0 = { x: 3.55, z: 3.15 }, HS2 = { x: 2.45, z: 2.62 }, BEHIND = { x: 2.3, z: 6.0 }, BORS0 = { x: 4.4, z: 5.9 }, BORS1 = { x: 3.05, z: 5.3 }, COR1 = { x: 5.15, z: 2.75 }, GAL0 = { x: .4, z: 6.2 }, LUC0 = { x: .6, z: -2.3 }, LUCL = { x: 3.55, z: 1.1 };
const QG = [[-1.9, 6.8], [2.6, 7.7], [6.2, 6.5]];
const LG = [[-1.0, -2.6], [-2.5, -3.1], [-5.6, -5.4], [5.6, -5.4], [-6.2, .6], [4.8, -4.4]].map(([x, z], i) => [x, z, i < 2 ? SOUTH : yawTo(w2(x, z), w2(0, 0))]);
const wp = ({ x, z }) => w2(x, z);
const rt = (t, x, z, o) => [t, ...w2(x, z), ...(o ? [o] : [])];
const yawHC0 = yawTo(wp(HAL0), wp(COR0)), yawCH0 = yawTo(wp(COR0), wp(HAL0)), yawCHs = yawTo(wp(COR0), wp(HS2));
const wH = route([rt(0, HAL0.x, HAL0.z, { yaw: yawHC0 }), rt(E.MOVE, HAL0.x, HAL0.z), rt(E.MOVE + .9, HS2.x, HS2.z, { yaw: 0 }), rt(E.DIVE, HS2.x, HS2.z), rt(E.DIVE + .5, 1.6, 4.4), rt(E.DIVE + .9, 1.7, 6.0), rt(E.DIVE + 1.3, BEHIND.x, BEHIND.z, { yaw: 0 }),
  rt(SH.storm + .1, BEHIND.x, BEHIND.z), rt(SH.storm + .7, BEHIND.x, BEHIND.z, { yaw: SOUTH }), rt(E.GO, BEHIND.x, BEHIND.z), rt(E.GO + .9, 1.0, 7.4), rt(E.GO + 2.1, .5, 9.4), rt(E.GO + 3.4, .4, 11.2), rt(E.GO + 4.0, .2, 12.2)], { leg: haldor });   // (B-36b: BEHIND is west of qg1's blade, whose point reaches (3.0, 6.5); down the hill west of qg1)
const wC = route([rt(0, COR0.x, COR0.z, { yaw: yawCH0 }), rt(E.MOVE + .1, COR0.x, COR0.z), rt(E.MOVE + .6, COR0.x, COR0.z, { yaw: yawCHs }), rt(E.BACK, COR0.x, COR0.z, { back: true }), rt(E.BACK + 1.3, COR1.x, COR1.z, { yaw: yawCHs })], { leg: corin });
const wB = route([rt(0, BORS0.x, BORS0.z, { yaw: 0 }), rt(E.SHIELD - .6, BORS0.x, BORS0.z), rt(E.SHIELD + .6, BORS1.x, BORS1.z, { yaw: yawTo(wp(BORS1), wp(COR1)) }), rt(E.GO + 1.0, BORS1.x, BORS1.z), rt(E.GO + 4.6, 2.2, 8.6), rt(E.GO + 5.4, 2.15, 9.5)], { leg: bors });
const wG = route([rt(0, GAL0.x, GAL0.z, { yaw: 0 }), rt(E.GO + 1.3, GAL0.x, GAL0.z), rt(E.GO + 4.7, -.9, 9.0), rt(E.GO + 5.5, -1.0, 9.9)], { leg: galen });
const QEND = [[-2.3, 10.2], [1.5, 10.0], [3.6, 10.4]];   // (where each guard is by the cut to the ride; each then walks on a metre)
const wQ = QG.map(([x, z], i) => route([rt(0, x, z, { yaw: 0 }), rt(E.GO + 1.2 + i * .25, x, z), rt(E.GO + 4.9 + i * .1, QEND[i][0], QEND[i][1]), rt(E.GO + 5.7 + i * .1, QEND[i][0], QEND[i][1] + 1.0)], { leg: qg[i] }));
const wL = route([rt(0, LUC0.x, LUC0.z, { yaw: SOUTH }), rt(E.L0, LUC0.x, LUC0.z), rt(E.L0 + 1.8, 3.7, -1.5), rt(E.L1, LUCL.x, LUCL.z, { yaw: WEST })], { leg: lucian });

// ---- the treaty sheets and the seals (I20-8, I20-9: copies of clip 19's treaty, I19-1, and clip 18's stamp, I18-1)
const sheet1 = sets.sheet('treaty'), sheet2 = sets.sheet('second treaty'), sealQ = sets.seal('Qi seal', 0xd8b030), sealL = sets.seal('Luvale seal', 0x1d8a88);
const ALT_TOP = F + 1, SEAL_Y = ALT_TOP + .0925 + .006, TREATY_YAW = .08, T1 = { x: 2.1, z: 1.40 }, T2 = { x: 2.62, z: 1.42 }, QS_OFF = { x: -.08, z: .05 }, LSEAL = { x: 2.72, z: 1.7 };
// (a thing in a fist is put at the CENTRE of the fist's own box, so it is in the fist on every frame, the grab's and the release's too: check-film-grips --only=fist found Qi's seal 4 cm off the fist at its pick-up and put-down frames when it sat at the hand's point)
const fistBox = (fig, side) => { const h = fig['hand' + side], b = new T.Box3(), m = new T.Box3(); h.traverse(o => { if (!o.isMesh) return; for (let p = o; p && p !== h; p = p.parent) if (p.userData?.hold) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(m.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); }); if (b.isEmpty()) h.getWorldPosition(b.min), b.max.copy(b.min); return b; };
const _fc = new T.Vector3(), fistC = (f, side = 'R') => { f.updateMatrixWorld(true); return fistBox(f, side).getCenter(_fc).clone(); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const SEAL1_HAND = P(T1.x + QS_OFF.x, SEAL_Y + .03, T1.z + QS_OFF.z), STAMP_P = P(T2.x + QS_OFF.x, SEAL_Y + .03, T2.z + QS_OFF.z), HOVER_P = P(T2.x + QS_OFF.x, SEAL_Y + .3, T2.z + QS_OFF.z), SHEET2_P = P(T2.x, ALT_TOP + .05, T2.z);
const T_PICK = E.PICK + 20 / 30, T_DOWNL = E.PUTL + 15 / 30;
function kThings(t) {
  sheet1.position.copy(P(T1.x, ALT_TOP, T1.z)); sheet1.rotation.set(0, TREATY_YAW, 0);
  if (t < E.TAKE_L + .5) sheet2.visible = false;
  else { sheet2.visible = true; if (t < T_DOWNL) { sheet2.position.copy(fistC(lucian, 'R')); sheet2.rotation.set(0, lucian.rotation.y + PI / 2, 0); } else { sheet2.position.copy(P(T2.x, ALT_TOP, T2.z)); sheet2.rotation.set(0, TREATY_YAW, 0); } }
  if (t < T_PICK) { sealQ.position.copy(P(T1.x + QS_OFF.x, SEAL_Y, T1.z + QS_OFF.z)); sealQ.rotation.set(0, TREATY_YAW, 0); }
  else if (t < E.DOWN) { sealQ.position.copy(fistC(haldor, 'L')); sealQ.quaternion.setFromAxisAngle(V(0, 1, 0), haldor.rotation.y); }
  else { sealQ.position.copy(P(T2.x + QS_OFF.x, SEAL_Y, T2.z + QS_OFF.z)); sealQ.rotation.set(0, TREATY_YAW, 0); }
  sealL.position.copy(P(LSEAL.x, SEAL_Y - .006, LSEAL.z)); sealL.rotation.set(0, -.2, 0);
  // (each thing in a fist declares its holder, userData.heldBy, for the scout's and check-film-grips's not-in-fist test: null when it lies down)
  sheet2.userData.heldBy = sheet2.visible && t < T_DOWNL ? { fig: lucian, hand: 'R' } : null;
  sealQ.userData.heldBy = t >= T_PICK && t < E.DOWN ? { fig: haldor, hand: 'L' } : null;
}

// ---- Haldor: his hands. LEFT to Qi's seal, over the second sheet, shaking, and down (the right sleeve is Corin's); then the RIGHT to his throat (at Kestrel, and again in the war room); the LEFT to his belt for the deeds and down on the war table
const CARRY_L = [.02, -.5, .5], CARRY_R = [.02, -.5, .5];
const shake = () => V(sin(tNow * 47) * .009, sin(tNow * 59 + 1) * .008, sin(tNow * 53 + 2) * .007);
const hoverNow = () => HOVER_P.clone().add(shake());
const pH = G.perform(haldor);
const nf = s_ => Math.round(s_ * 30);
pH.add(E.PICK, G.pickUp(haldor, { side: 'L', at: SEAL1_HAND, carry: CARRY_L, lean: .12, reach: 14, wait: 5 }));
pH.add(E.HOVER, { L: [{ f: 0, arm: CARRY_L }, { f: 9, world: hoverNow, ease: 'inout', bow: .1 }, { f: 21, world: hoverNow, drag: 0 }], marks: {}, frames: 21 });
const mPut = pH.add(E.PUTH, G.putDown(haldor, { side: 'L', at: STAMP_P, from: { world: hoverNow }, lean: .2, rest: true }));
if (Math.abs((mPut?.down ?? E.DOWN) - E.DOWN) > 1e-3) console.warn('clip20: the seal\'s down mark is not E.DOWN', mPut?.down, E.DOWN);
const CHIN = { spot: 'chin', gap: .04, off: [0, -.1, .02], elbow: 'out', hand: { palm: 'in', fingers: 'up' } };
{ const n = nf(SH.storm - E.CLUTCH);
  pH.add(E.CLUTCH, { R: [{ f: 0, rest: true }, { f: 12, side: 'R', ...CHIN, ease: 'inout' }, { f: n, side: 'R', ...CHIN }, { f: n + 14, rest: true, ease: 'inout' }], marks: {}, frames: n + 14 }); }
{ const n = nf(E.TAKE - 0.4 - (E.THROAT - .2));
  pH.add(E.THROAT - .2, { R: [{ f: 0, rest: true }, { f: 14, side: 'R', ...CHIN, ease: 'inout' }, { f: n, side: 'R', ...CHIN }, { f: n + 14, rest: true, ease: 'inout' }], marks: {}, frames: n + 14 }); }
pH.add(E.TAKE - .2, { L: [{ f: 0, rest: true }, { f: 12, spot: 'hip', side: 'L', gap: .03, ease: 'inout', elbow: 'out', hand: { palm: 'in', fingers: 'down' } }, { f: 21, arm: CARRY_L, ease: 'inout' }, { f: 22, arm: CARRY_L }], marks: {}, frames: 22 });
const DEED = { x: -.62, z: 10.2 };   // (B-36b) where Haldor lays the deeds: 0.2 m inside the table's east edge
const DEED_T = PG(DEED.x, TOP + .06, DEED.z);
const mDeed = pH.add(E.PUT, G.putDown(haldor, { side: 'L', at: DEED_T, from: { arm: CARRY_L }, lean: .2 }));
const T_DEED = E.PUT + 15 / 30;
if (Math.abs((mDeed?.down ?? T_DEED) - T_DEED) > 1e-3) console.warn('clip20: the deeds\' down mark is not E.PUT + .5', mDeed?.down, T_DEED);
// ---- Lucian: the second sheet out of his robe (his hand to his breast), carried, laid beside the first (putDown's reach, his right hand)
const pL = G.perform(lucian);
pL.add(E.TAKE_L, { R: [{ f: 0, rest: true }, { f: 8, spot: 'sternum', side: 'R', gap: .05, ease: 'inout', elbow: 'out', hand: { palm: 'in' } }, { f: 12, spot: 'sternum', side: 'R', gap: .05, hand: { palm: 'in' } }, { f: 26, arm: CARRY_R, ease: 'inout' }], marks: {}, frames: 26 });
G.hold(pL, E.TAKE_L + 26 / 30 + .05, 'R', { arm: CARRY_R });
pL.add(E.PUTL, G.putDown(lucian, { side: 'R', at: SHEET2_P, from: { arm: CARRY_R }, lean: .2 }));
// ---- Corin: his left hand on Haldor's right sleeve until he lowers the blade
const pC = G.perform(corin);
// (B-36b, clip 19's own fix, B-35b: "a hand on a sleeve rests on it, at most about 2 cm in") a world key is the fist's middle (cineGesture spot()): the point is 20 cm up Haldor's forearm from his hand, then out of its axis toward Corin's chest by the
// forearm box's half-depth that way and the fist box's, less SLEEVE_PRESS. Clip 19's `sleeve`, but toward the chest of Corin's MARK (COR0, where he stands until the blade comes down), not his pose of the frame before: the knife flash is built from cold
const SLEEVE_PRESS = .012, _sq = new T.Quaternion(), _ss = V(0, 0, 0), _sn = V(0, 0, 0);
const halfAlong = (o, half, n) => { o.getWorldQuaternion(_sq).invert(); o.getWorldScale(_ss); _sn.copy(n).applyQuaternion(_sq); return Math.abs(_sn.x) * half[0] * _ss.x + Math.abs(_sn.y) * half[1] * _ss.y + Math.abs(_sn.z) * half[2] * _ss.z; };
const sleeve = () => { haldor.updateMatrixWorld(true); corin.updateMatrixWorld(true);
  const fo = haldor.foreR, h = haldor.handR.getWorldPosition(V(0, 0, 0)), e = fo.getWorldPosition(V(0, 0, 0)), ax = e.sub(h).normalize(), p = h.addScaledVector(ax, .2), [cx, cz] = wp(COR0);
  const n = V(cx, F + 1.3, cz).sub(p); n.addScaledVector(ax, -n.dot(ax)); if (n.lengthSq() < 1e-6) return p; n.normalize();
  const A = haldor.spec.arm.size, fg = corin.fistL.geometry; if (!fg.boundingBox) fg.computeBoundingBox(); const fb = fg.boundingBox;
  const out = halfAlong(fo, [A[0] / 2, 0, A[2] / 2], n) + halfAlong(corin.fistL, [(fb.max.x - fb.min.x) / 2, (fb.max.y - fb.min.y) / 2, (fb.max.z - fb.min.z) / 2], n) - SLEEVE_PRESS;
  return p.addScaledVector(n, out); };
{ const HAND = { palm: 'down' }, n = nf(E.LOWER - .05); pC.add(0, { L: [{ f: 0, world: sleeve, elbow: 'down', hand: HAND, drag: 0, live: 0 }, { f: n, world: sleeve, off: [0, -.02, 0], elbow: 'down', hand: HAND, drag: 0 }, { f: n + 14, rest: true, ease: 'out' }], marks: {}, frames: n + 16 }); }

// ---- the swords and the arms (the sword-fight kit): Corin's blade solved on Haldor's chin on every frame while he is held; the guards' swords at the guard, then lowered; Bors's board braced
const KC = S.swordKit(corin, { hand: 'R' }), kq = qg.map(f => S.swordKit(f, { hand: 'R' })), KB = S.swordKit(bors, { hand: 'R', shield: true });
const SHIELD_B = bors.handL.children.find(c => c.userData?.hold === 'shield');   // (clip 19 hides Bors's board: it appears on the cut to `low`, as he takes it up)
const readyC = A.addPose(KC.P.ready, { lean: .02 });
const BD = [.04, .56, .83], TIPD = .42;
const bladePose = at_ => upper(S.armed(corin, readyC, { at: at_, blade: BD, flat: [1, 0, 0] }));
const hipC = upper(S.armed(corin, readyC, { at: [.115, .40, .03], blade: [.1, -.3, 1], flat: [1, 0, 0] })), midC = upper(S.armed(corin, readyC, { at: [.46, .52, .36], blade: [.66, .2, 1], flat: [1, 0, 0] }));
const guardQ = kq.map(k => upper(k.guard)), lowQ = qg.map((f, i) => upper(S.armed(f, A.addPose(kq[i].P.ready, { lean: .02 }), { at: [.2, .36, .24], blade: [.05, -.55, .84], flat: [1, 0, 0] }))), braced = upper(KB.takes.braced);
const BLADES = new Map(); let LAST_AT = null, ANCH = null;
function chinNow() {   // (B-36b: clip 19's mark, so the seam holds: the point 1.5 cm in from the face's front edge and 1.2 cm under the head block's underside (clip19.js solveBlade, B-35b), where it goes into neither his head nor his chest)
  haldor.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(skin.plane), chin = V((bx.min.x + bx.max.x) / 2, bx.min.y + .015, (bx.min.z + bx.max.z) / 2);
  const hf = V(-sin(haldor.rotation.y + (haldor.head.rotation?.y ?? 0)), 0, -cos(haldor.rotation.y)); chin.addScaledVector(hf, -.015);
  if (haldor.skull?.geometry) { const sk = haldor.skull, g = sk.geometry; if (!g.boundingBox) g.computeBoundingBox(); const lp = sk.worldToLocal(chin.clone()); lp.y = g.boundingBox.min.y - .012 / sk.getWorldScale(V(0, 0, 0)).y; chin.copy(sk.localToWorld(lp)); }
  return chin;
}
function bladeAt(t, pl) {        // Corin's raised pose with the point on Haldor's chin on this frame (the blade follows the chin: 2 corrections, memoised by frame)
  const key = Math.round(t * FPS); if (BLADES.has(key)) { const m = BLADES.get(key); LAST_AT = m.at; return m.pose; }
  const chin = chinNow(), cp = V(pl.x, F, pl.z), yaw = pl.yaw, fw = V(-sin(yaw), 0, -cos(yaw)), rg = V(cos(yaw), 0, -sin(yaw)), H = heightOf(corin);
  const bd = rg.clone().multiplyScalar(BD[0]).add(V(0, BD[1], 0)).addScaledVector(fw, BD[2]).normalize();
  const local = p => { const r = p.clone().sub(cp); return [r.dot(rg) / H, (p.y - cp.y) / H, r.dot(fw) / H]; };
  let at_ = local(chin.clone().addScaledVector(bd, -TIPD)), pose = bladePose(at_);
  for (let i = 0; i < 3; i++) {
    pose = bladePose(at_); act(corin, { ...pl, y: F }, t, pC.pose(t, { x: pl.x, z: pl.z, yaw }, { ...pose, y: F })); swC.set(false); corin.updateMatrixWorld(true);
    const err = chin.clone().sub(swC.tip.getWorldPosition(V(0, 0, 0))); if (err.length() < .008) break;
    at_ = at_.map((v, k) => v + [err.dot(rg), err.y, err.dot(fw)][k] / H);
  }
  pose = bladePose(at_); BLADES.set(key, { at: at_, pose }); LAST_AT = at_; return pose;
}
function haldorBody(t, kest = true) {
  const q = { ...(kest ? idle.haldor(t) : idle.haldorW(t)), y: kest ? F : FW };
  if (!kest) { const r = sm(SH.h2, SH.h2 + .8, t); q.lean = (q.lean ?? 0) - .03 + .1 * r; q.headPitch = (q.headPitch ?? 0) + .06 * r; return q; }
  const fear = 1 - .6 * sm(E.MOVE, E.MOVE + .9, t) * (1 - sm(E.DOWN + .5, E.LOWER, t)) - .4 * sm(E.CLUTCH - 1.5, E.CLUTCH, t), puff = 1 - sm(E.MOVE, E.MOVE + .8, t);
  const bolt = sm(E.DIVE, E.DIVE + .3, t) * (1 - sm(E.DIVE + 1.25, E.DIVE + 2.0, t)), hunch = sm(E.DIVE + 1.25, E.DIVE + 2.0, t) * (1 - sm(SH.host + 1.2, SH.storm + .3, t)), rage = sm(SH.host + 1.0, SH.storm + .4, t);
  for (const k of ['lean', 'spine', 'tilt', 'headPitch']) if (PUFFED[k] !== undefined) q[k] = (q[k] ?? 0) + (PUFFED[k] - (q[k] ?? 0)) * puff;
  q.lean = (q.lean ?? 0) - .12 * fear + .38 * bolt + .14 * hunch - .06 * rage; q.spine = (q.spine ?? 0) - .06 * fear + .12 * bolt + .08 * hunch - .05 * rage; q.headPitch = (q.headPitch ?? 0) + .3 * fear - .1 * bolt - .05 * hunch + .1 * rage;
  return q;
}
// the look-rounds: his head turns with `look` marks in the faces below; the body's own turn is the route's
function kBodies(t, kest = t) {
  if (t >= E.LOWER) { if (!ANCH) { const save = tNow; kBodies(E.LOWER - .02); ANCH = LAST_AT.slice(); tNow = save; } }
  tNow = t; const tk = kest;
  const wh = wH(tk), qh = pH.pose(tk, { x: wh.x, z: wh.z, yaw: wh.yaw }, haldorBody(tk));
  act(haldor, { x: wh.x, z: wh.z, yaw: wh.yaw, phase: wh.phase ?? 0, stride: wh.stride ?? 0, run: wh.run, y: F }, t, qh);
  const wc = wC(tk), pl = { x: wc.x, z: wc.z, yaw: wc.yaw, phase: wc.phase ?? 0, stride: wc.stride ?? 0, run: wc.run, back: wc.back };   // (B-36b: the route's backward-step flag goes to the pose, so check-film-motion reads his step back as a step back, not a crab)
  let qc;
  if (tk < E.LOWER) { qc = bladeAt(tk, pl); swC.set(false); }
  else { swC.set(false); const k = sm(E.LOWER, E.LOWER + .35, tk), j = sm(E.LOWER + .35, E.LOWER + .85, tk); const a = bladePose(ANCH); qc = tk < E.LOWER + .35 ? A.blendPose(a, midC, k, corin) : A.blendPose(midC, hipC, j, corin); }
  act(corin, { ...pl, y: F }, t, pC.pose(tk, { x: wc.x, z: wc.z, yaw: wc.yaw }, { ...qc, y: F }));
  const wb = wB(tk); act(bors, { x: wb.x, z: wb.z, yaw: wb.yaw, phase: wb.phase ?? 0, stride: wb.stride ?? 0, run: wb.run, y: F }, t, { ...A.blendPose({ ...idle.bors(tk), y: F }, braced, sm(E.SHIELD, E.SHIELD + .8, tk) * (1 - sm(E.GO - .3, E.GO + .3, tk)), bors), y: F });
  if (SHIELD_B) SHIELD_B.visible = tk >= SH.low - .05;
  const wg = wG(tk); act(galen, { x: wg.x, z: wg.z, yaw: wg.yaw, phase: wg.phase ?? 0, stride: wg.stride ?? 0, run: wg.run, y: F }, t, { ...idle.galen(tk), y: F });
  const wl = wL(tk); act(lucian, { x: wl.x, z: wl.z, yaw: wl.yaw, phase: wl.phase ?? 0, stride: wl.stride ?? 0, run: wl.run, y: F }, t, pL.pose(tk, { x: wl.x, z: wl.z, yaw: wl.yaw }, { ...idle.lucian(tk), y: F }));
  qg.forEach((g, i) => { const w = wQ[i](tk), base = { ...idle.qg[i](tk) }; swQ[i].set(false);
    act(g, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: F }, t, { ...A.blendPose(A.blendPose(base, guardQ[i], sm(-1, .1, tk), qg[i]), lowQ[i], 0, qg[i])   /* (the guards keep their blades at guard until they ride: the blend to the lowered pose swept each sword through its own body, 10 cm, check-film-grips --only=through) */, y: F }); });
  lg.forEach((g, i) => { const [x, z, yaw] = LG[i], w = w2(x, z); act(g, { x: w[0], z: w[1], yaw, y: F }, t, { ...idle.lg[i](tk), y: F }); });
  kThings(tk); HOST.draw(tk);
}

// ================================================================== the ride home (HORSE_RIDING S4: the game's horse, the speed picks the gait) and the gate
const horse = (name, coat) => { const h = R.createRideHorse({ name, coat, size: 1.68 }); scene.add(h); h.visible = false; return h; };
const hR = ['darkbrown', 'creamy', 'gray', 'chestnut', 'brown'].map((c, i) => horse('hRide' + i, c)), hM = horse('hMsg', 'chestnut'), hE = [horse('hEnv0', 'darkbrown'), horse('hEnv1', 'creamy'), horse('hEnv2', 'brown')];
const trackOf = (beast, keys, yaw0, groundAt) => R.ridePath(keys, { horse: beast, groundAt, yaw0 });
const [KOX, , KOZ] = atK(0, 0, 0), SOFT = new Set(['TORCH', 'WALL_TORCH', 'SHORT_GRASS', 'TALL_GRASS', 'FERN', 'DANDELION', 'POPPY'].map(k => BLOCKS[k]).filter(Boolean));
const colTop = (lx, lz) => { const x = Math.floor(KOX + lx), z = Math.floor(KOZ + lz); for (let y = 24; y > 0; y--) { const id = stage.world.getVoxel(x, y, z); if (id && !SOFT.has(id) && !K.isPlant(id)) return y + 1; } return 4; };
const GZ0 = -2, GN = 140, GRID = Array.from({ length: GN }, (_, i) => (colTop(-2, GZ0 + i * .5) + colTop(-1, GZ0 + i * .5) + colTop(0, GZ0 + i * .5)) / 3), SMOOTH = GRID.map((_, i) => { let sum = 0, n = 0; for (let k = -6; k <= 6; k++) { const j = Math.min(GN - 1, Math.max(0, i + k)); sum += GRID[j]; n++; } return sum / n; });
const kGround = (x, z) => { const u = Math.min(GN - 1.001, Math.max(0, (z - KOZ - GZ0) / .5)), i = Math.floor(u); return SMOOTH[i] + (SMOOTH[i + 1] - SMOOTH[i]) * (u - i); };
const V_RIDE = 8, RIDE_Z0 = [14, 10.5, 9.5, 7, 5.5], RIDE_X = [.6, -.9, 1.4, -.3, .9], RIDE_WHO = [haldor, bors, galen, qg[0], qg[1]];
const pR = RIDE_WHO.map((_, i) => { const [a0, , b0] = atK(RIDE_X[i], 0, RIDE_Z0[i]), [a1, , b1] = atK(RIDE_X[i], 0, RIDE_Z0[i] + V_RIDE * (SH.wr0 - SH.rideA)); return trackOf(hR[i], [[SH.rideA, a0, b0], [SH.wr0, a1, b1]], 0, kGround); });
const V_MSG = 14, [m0x, , m0z] = atG(-166, FG, 32), [m1x, , m1z] = atG(-166 - V_MSG * 3, FG, 32), pM = trackOf(hM, [[SH.gallop, m0x, m0z], [SH.gallop + 3, m1x, m1z]], PI / 2, () => FG);
const T_ENV = SH.gate1, V_ENV = 6, ENVZ = [30.7, 32.2, 33.7], ENVX0 = [-218.4, -215.9, -219.9];
const pE = ENVZ.map((z, i) => { const [a0, , b0] = atG(ENVX0[i], FG, z), [a1, , b1] = atG(ENVX0[i] + V_ENV * 14, FG, z); return trackOf(hE[i], [[T_ENV, a0, b0], [T_ENV + 14, a1, b1]], -PI / 2, () => FG); });
const seated = (beast, rider) => R.createMount(beast, rider, q => { const { x, z, yaw, ...rest } = q; director.act(rider, { x, z, yaw, phase: 0, stride: 0 }, tNow, rest); });
const mR = RIDE_WHO.map((f, i) => seated(hR[i], f)), mM = seated(hM, msg), mE = env.map((e, i) => seated(hE[i], e));
// THE BANNERS IN THEIR RIDERS' FISTS (B-36): each is a grip group, userData.hold 'upright', its ORIGIN THE FIST (position 0, 0, 0); the pole runs from .4 m below the fist to 3.6 m above it (clip20/sets.js banner). Before B-36 the group sat
// .5 m along the HAND's axis from the fist, which with the forearm held forward put the pole half a metre ahead of the fist: the poles that stood in the air beside the riders (the user's still at 0:45).
const banners = BANNER.map(([c, b], i) => { const g = sets.banner(c, b); g.userData.hold = 'upright'; g.userData.tilt = .06; g.position.set(0, 0, 0); env[i].handR.add(g); env[i].props.banner = g; return g; });
const dust = A.createDustInstanced(scene, { color: 0xc9b58c, max: 1200, life: .9, size: 2.4 });
for (const p of pR) for (const e of R.dustEvents(p, { from: p.t0, to: p.t1, amount: .9 })) dust.burst({ ...e, color: 0x8a8a5a });
for (const e of R.dustEvents(pM, { from: pM.t0, to: pM.t1, amount: 1 })) dust.burst({ ...e, color: 0xcdb88d });
for (const p of pE) for (const e of R.dustEvents(p, { from: p.t0, to: p.t1, amount: .8 })) dust.burst({ ...e, color: 0xcdb88d });
const deeds = sets.deeds;

// ================================================================== Goldport's war room (hall coordinates; clip 10's room, the table at (-2, 11))
const HP = { x: -1.45, z: 8.9 }, MS0 = { x: .75, z: 10.9 }, MS1 = { x: -.06, z: 10.2 }, GW0 = { x: 1.9, z: 13.4 }, GW1 = { x: -.05, z: 8.7 }, HT = { x: -1.1, z: 9.4 };
const ht = (t, x, z, o) => [t, ...h2(x, z), ...(o ? [o] : [])];
const yH = (a, b) => yawTo(h2(a.x, a.z), h2(b.x, b.z));
const wHW = route([ht(SH.wr0, -3.3, 8.8, { yaw: EAST }), ht(SH.wr0 + 1.6, -1.0, 8.8), ht(SH.wr0 + 2.2, -1.0, 8.8, { yaw: yH({ x: -1, z: 8.8 }, MS0) }), ht(SH.wr0 + 2.8, -1.0, 8.8, { yaw: WEST }), ht(SH.wr1 + .9, -2.8, 8.7), ht(SH.wr1 + 1.4, -2.8, 8.7, { yaw: EAST }),
  ht(SH.fld1 + 1.4, HP.x, HP.z), ht(E.GK, HP.x, HP.z, { yaw: yH(HP, GW1) }), ht(E.TAKE - .3, HP.x, HP.z), ht(E.TAKE + .3, HT.x, HT.z, { yaw: yH(HT, DEED) })], { leg: haldor });
const wMW = route([ht(SH.wr0, MS0.x, MS0.z, { yaw: WEST }), ht(E.MSG - 1.2, MS0.x, MS0.z), ht(E.MSG - .2, MS1.x, MS1.z, { yaw: WEST })], { leg: msg });   // (he steps to the table's east end, at his own side, and takes up the deeds from there, upright)
const wGW = route([ht(SH.wr0, GW0.x, GW0.z, { yaw: NORTH_OF(GW0) }), ht(E.GALEN - 1.5, GW0.x, GW0.z), ht(E.GALEN - .4, 2.05, 11.2, { yaw: yH({ x: 2.05, z: 11.2 }, { x: 1.6, z: 9.6 }) }), ht(E.GALEN + .5, 1.6, 9.6), ht(E.GK - .2, GW1.x, GW1.z, { yaw: yH(GW1, HP) })], { leg: galen });
function NORTH_OF(p) { return yH(p, { x: p.x - 1.5, z: p.z - 3 }); }
function wBodies(t) {
  tNow = t;
  const wh = wHW(t), qh = pH.pose(t, { x: wh.x, z: wh.z, yaw: wh.yaw }, haldorBody(t, false));
  act(haldor, { x: wh.x, z: wh.z, yaw: wh.yaw, phase: wh.phase ?? 0, stride: wh.stride ?? 0, run: wh.run, y: FW }, t, qh);
  const wg = wGW(t); act(galen, { x: wg.x, z: wg.z, yaw: wg.yaw, phase: wg.phase ?? 0, stride: wg.stride ?? 0, run: wg.run, y: FW }, t, { ...idle.galen(t), y: FW });
  const wm = wMW(t); act(msg, { x: wm.x, z: wm.z, yaw: wm.yaw, phase: wm.phase ?? 0, stride: wm.stride ?? 0, run: wm.run, y: FW }, t, pM_.pose(t, { x: wm.x, z: wm.z, yaw: wm.yaw }, { ...idle.msg(t), y: FW }));
  dealWithDeeds(t);
}
const pM_ = G.perform(msg);
{ const at = PG(DEED.x, TOP + .17, DEED.z); pM_.add(E.MSG, G.pickUp(msg, { side: 'R', at, carry: CARRY_R, lean: .02, reach: 14, wait: 5 })); }   // (B-36b: upright: at lean .1 his head swung .25 m toward the table and filled the lens)
function dealWithDeeds(t) {
  const hand = fistC(haldor, 'L');
  deeds.userData.heldBy = t >= E.TAKE && t < T_DEED ? { fig: haldor, hand: 'L' } : t >= E.MSG + 20 / 30 ? { fig: msg, hand: 'R' } : null;
  if (t < E.TAKE) { deeds.position.copy(haldor.localToWorld(V(-.26, 1.02, -.12))); deeds.rotation.set(0, haldor.rotation.y + .5, .5); }
  else if (t < T_DEED) { deeds.position.copy(hand); deeds.rotation.set(0, haldor.rotation.y + 1.3, 0); }
  else if (t < E.MSG + 20 / 30) { deeds.position.copy(PG(DEED.x, TOP + .04, DEED.z)); deeds.rotation.set(0, .35, 0); }
  else { deeds.position.copy(fistC(msg, 'R')); deeds.rotation.set(0, msg.rotation.y, PI / 2); }
}

// ================================================================== the field (the departure) and the realms
const FW_ = await fieldWorld({ cast: FC, scene, act, place: atK, at: SH.leave, len: endOf('leave') - SH.leave, standAt: SH.fld1 });
const SUN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 3.0, shadow: .9, soft: .05 };
const SUN_IN = { dir: [.35, .75, .45], color: '#fff0d6', intensity: 1.0, shadow: .8, soft: .06 };
const POCKET = REALM_SHOTS;
const PWIN = windowsOf(SHOTS, POCKET).map(w => ({ ...w, flash: false }));
const pk = createPockets({ windows: PWIN });
const LENS = Object.fromEntries(HOLDS.map(n => [n, SHOTS.find(s => s.name === n) ? (SHOTS[SHOTS.findIndex(s => s.name === n) + 1]?.at ?? END) - SH[n] : 1]));
const GI = await realmShots({ pk, stage, scene, act, sets, cast: GC, S: SH, len: LENS, fps: FPS, sun: SUN_IN });
{ const bad = checkWindows(PWIN, [...SHOTS.map(s => s.at), SHOTS.end], { fps: FPS }); console.info('clip20 pocket windows', JSON.stringify(PWIN.map(w => [w.name, w.pocket, +w.at.toFixed(3), +w.end.toFixed(3)])), 'problems', JSON.stringify(bad), 'fits', JSON.stringify(GI.fits)); }
const HOST = kestrelHost({ scene, cast: { hostFoot }, at: atK, heightAt: kestrelHeight, G0 });

// ================================================================== the director: who is shown where
const horses = [...hR, hM, ...hE];
function showFor(name) {
  const here = placeOf(name), wr = here === 'war', k = here === 'kestrel';
  const shown = new Set(k ? kestrelCast : here === 'ride' ? RIDE_WHO : wr ? [haldor, galen, msg] : here === 'gate' ? (name === 'gallop' ? [msg] : env) : []);
  for (const f of everyone) f.visible = shown.has(f);
  hR.forEach(h => { h.visible = here === 'ride'; }); hM.visible = name === 'gallop'; hE.forEach(h => { h.visible = here === 'gate' && name !== 'gallop'; });
  for (const o of [sheet1, sheet2, sealQ, sealL]) o.visible = k;
  deeds.visible = wr || name === 'gallop' || name === 'gate1';
  if (here !== 'field') FW_.off();
  const nn = NEAR[name] ?? .4; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); }
  return here;
}
function bodiesAt(t, name) {
  const here = showFor(name); tNow = t;
  if (here === 'kestrel') { if (name === 'knife') { kBodies(KNIFE_T, KNIFE_T); tNow = t; swC.glint(.3); } else { swC.glint(0); kBodies(t); } skinAt(t, name === 'knife'); return; }
  if (here === 'ride') { RIDE_WHO.forEach((f, i) => { const sw = qg.indexOf(f); if (sw >= 0) swQ[sw].set(true); }); mR.forEach((m, i) => m.ride(pR[i].at(t), { path: pR[i] })); dust.update(t); skinAt(t); return; }
  if (here === 'war') { wBodies(t); skinAt(t); return; }
  if (here === 'field') { if (name === 'leave') FW_.leave(t); else FW_.stand(t); return; }
  if (here === 'gate') {
    dust.update(t);
    if (name === 'gallop') { mM.ride(pM.at(t), { hands: 'left', path: pM }); deeds.position.copy(fistC(msg, 'R')); deeds.rotation.set(0, msg.rotation.y, PI / 2); deeds.userData.heldBy = { fig: msg, hand: 'R' }; }
    else { mE.forEach((m, i) => m.ride(pE[i].at(t), { hands: 'left', path: pE[i] })); }
  }
}
const KNIFE_T = .05;
const NEAR = { lay: .5, lay2: .4, co: .3, stamp: .3, low: .3, dive: .3, look: .3, host: .5, storm: .3, down: .5, rideA: .6, rideB: .3, wr0: .5, knife: .3, wr1: .3, wr1b: .3, fld1: .5, wr2: .4, stop: .3, h1: .3, gal: .3, patch: .6, h2: .3, fJin: .3, fQin: .3, fChu: .3, map: .3, gal2: .3, throat: .3, eyes: .3, maplook: .3, slam: .3, give: .3, give2: .3, gallop: .6, leave: .5, gate1: .6, gate2: .4, gate3: .6 };

// ================================================================== faces (facial-acting S6; crowd S3: every face its own)
const actors = { ...Object.fromEntries(everyone.map(f => [f.name, f])), ...Object.fromEntries(GC.list.map(f => [f.name, f])) };
const to = f => () => headOf(f), ROAD = () => PG(-150, 8, 32), HOSTLOOK = () => P(0, G0 + 1.7, -37), SUTH = () => P(1, F + 1.7, 20);
const MAPPIN = () => PG(-1.25, TOP + .3, 10.6), SHEET = () => P(T2.x, ALT_TOP, T2.z), SEALHERE = () => P(T1.x + QS_OFF.x, ALT_TOP, T1.z), LGLOOK = i => () => P(LG[i][0], F + 1.7, LG[i][1]);
const AHEAD = () => PG(HT.x + 1.4, FW + 1.55, HT.z + 2.65);   // (B-36b: Haldor says the kept word looking ahead across the table, 18 degrees off the lens, not at the messenger)
const B = (who, t, emotion, amount, look) => ({ who, t, emotion, amount, ...(look ? { look } : {}) });
const GK = E.GK, HG = E.HG;
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at),
  opening: { haldor: 'fear', galen: 'alarm', bors: 'alarm', lucian: 'surprise', corin: 'resolve', qg0: 'fury', qg1: 'alarm', qg2: 'contempt', lg0: 'resolve', lg1: 'resolve', lg2: 'contempt', lg3: 'resolve', lg4: 'doubt', lg5: 'resolve', messenger: 'resolve', env0: 'surprise', env1: 'doubt', env2: 'resolve', ...GI.opening },
  beats: [
    B('haldor', 0, 'fear', 1, to(corin)), B('haldor', E.MOVE, 'alarm', .9, SEALHERE), B('haldor', E.PICK + .5, 'fear', .9, SEALHERE), B('haldor', E.HOVER + .2, 'grief', .6, SHEET), B('haldor', E.DOWN + .1, 'alarm', .8, to(corin)), B('haldor', E.DIVE, 'fear', .95, to(corin)),
    B('haldor', E.CLUTCH, 'fear', .8, to(corin)), B('haldor', E.LOOK0, 'doubt', .6, LGLOOK(3)), B('haldor', E.LOOK0 + .8, 'alarm', .6, LGLOOK(1)), B('haldor', SH.host, 'doubt', .7, HOSTLOOK), B('haldor', SH.host + 1.2, 'fury', .6, HOSTLOOK), B('haldor', SH.storm, 'fury', 1, SUTH), B('haldor', SH.down, 'fury', 1, SUTH),
    B('haldor', SH.rideA, 'fury', 1, ROAD), B('haldor', SH.rideB, 'fury', 1, ROAD), B('haldor', SH.wr0, 'fury', .9, to(msg)), B('haldor', SH.wr1, 'fury', 1, to(msg)), B('haldor', E.GALEN, 'alarm', .5, to(galen)),
    B('haldor', GK + .5, 'doubt', .6, to(galen)), B('haldor', GK + 6, 'grief', .35, to(galen)), B('haldor', GK + 11, 'fear', .55, to(galen)), B('haldor', E.THROAT - .3, 'fear', .7, to(galen)), B('haldor', E.THROAT + 1.1, 'doubt', .5, MAPPIN),
    B('haldor', E.TAKE, 'resolve', .7, () => PG(DEED.x, TOP, DEED.z)), B('haldor', HG + 3.4, 'resolve', 1, AHEAD),
    B('galen', 0, 'alarm', .5, to(corin)), B('galen', E.GO, 'resolve', .5, to(haldor)), B('galen', SH.wr0, 'resolve', .6, to(haldor)), B('galen', E.GALEN, 'resolve', .85, to(haldor)), B('galen', E.THROAT + .6, 'resolve', .95, to(haldor)), B('galen', HG + 2, 'calm', .7, to(haldor)),
    B('bors', 0, 'alarm', .6, to(corin)), B('bors', GK, 'resolve', .5, to(corin)),
    B('lucian', 0, 'surprise', .5, to(haldor)), B('lucian', E.PUTL, 'grief', .5, SHEET), B('lucian', E.DOWN, 'surprise', .5, to(haldor)),
    B('corin', 0, 'resolve', 1, to(haldor)), B('corin', E.CO, 'calm', .7, to(haldor)), B('corin', E.LOWER, 'calm', .5, to(haldor)),
    B('qg0', 0, 'fury', .9, to(corin)), B('qg0', E.LOWER + .5, 'doubt', .5, to(haldor)), B('qg1', 0, 'alarm', .9, to(corin)), B('qg1', E.LOWER + .5, 'alarm', .5, to(haldor)), B('qg2', 0, 'contempt', .85, to(corin)), B('qg2', E.LOWER + .5, 'doubt', .45, to(haldor)),
    B('lg0', 0, 'resolve', .55, to(haldor)), B('lg1', 0, 'resolve', .5, to(haldor)), B('lg2', 0, 'contempt', .45, to(haldor)), B('lg3', 0, 'resolve', .5, to(haldor)), B('lg4', 0, 'doubt', .4, to(haldor)), B('lg5', 0, 'resolve', .5, to(haldor)),
    B('messenger', 0, 'resolve', .8, to(haldor)), B('messenger', SH.gallop, 'resolve', .95, () => PG(-215, 6, 32)),
    B('env0', T_ENV, 'neutral', .5, ROAD), B('env0', E.EN1 - .2, 'surprise', .8, to(env[1])), B('env0', E.EN3, 'smile', .5, ROAD), B('env1', T_ENV, 'doubt', .4, ROAD), B('env1', E.EN2 - .2, 'doubt', .7, to(env[0])), B('env1', E.EN3 + .5, 'joy', .45, ROAD),
    B('env2', T_ENV, 'resolve', .4, ROAD), B('env2', E.EN3 - .2, 'resolve', .8, ROAD), B('env2', E.EN3 + 1.2, 'joy', .55, ROAD),
    ...GI.beats,
  ],
  lines: [{ ...LINES[0], emotion: 'calm', amount: .8, after: 'calm' }, { ...LINES[1], emotion: 'fury', amount: 1, after: 'fury' }, { ...LINES[2], emotion: 'fury', amount: 1, after: 'fury' }, { ...LINES[3], emotion: 'resolve', amount: .9, after: 'calm' },
    { ...LINES[4], emotion: 'resolve', amount: .9, after: 'joy' }, { ...LINES[5], emotion: 'surprise', amount: .8, after: 'surprise' }, { ...LINES[6], emotion: 'doubt', amount: .7, after: 'doubt' }, { ...LINES[7], emotion: 'resolve', amount: .8, after: 'joy' }] });
const shotAt = t => SHOTS.findLast(s => t >= s.at - 1e-6) ?? SHOTS[0];
const KNAMES = kestrelCast.map(f => f.name);
const FACES = Object.fromEntries(SHOTS.map(s => { const p = placeOf(s.name); return [s.name, GI.faces[s.name] ?? (p === 'kestrel' ? KNAMES : p === 'ride' ? RIDE_WHO.map(f => f.name) : p === 'war' ? ['haldor', 'galen', 'messenger'] : s.name === 'gallop' ? ['messenger'] : p === 'gate' ? env.map(f => f.name) : [])]; }));
function applyFaces(t, names) { const on = names.filter(n => actors[n]?.visible); for (const n of on) actors[n].updateMatrixWorld(true);
  if (on.length) face.apply(t, on, { headShare: .22 });
  for (const n of on) { const h = actors[n].head; if (h) h.rotation.z = Math.max(-.17, Math.min(.17, h.rotation.z)); } }
const directors = { war: t => { const n = shotAt(t).name; pk.sync(t);
  if (REALM_SHOTS[n]) { showFor(n); GI.pose(n, t); applyFaces(t, FACES[n]); return; }
  bodiesAt(t, n); if (placeOf(n) !== 'field') applyFaces(t, FACES[n] ?? []); } };

// ================================================================== the lenses (every lens the camera kit's, SKILL_CALLS rule 2; each hold moves; the focus on the eyes)
const deep = c => Camera.deepLens(c, c.pos.distanceTo(c.look), 8);
const fixed = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate });
const fixedH = (pos, look, fov, rate = .02, from = 0) => pushIn(() => ({ pos: PG(...pos), look: PG(...look), fov }), { from, rate });
const eyesOf = f => { f.updateMatrixWorld(true); return eyePoint(f, V(0, 0, 0)); };
const few = (cam, figs, o) => (t, k) => Camera.fewSharp(cam(t, k), figs.map(eyesOf), o);
const two = (cam, a, b) => twoSharp(cam, () => eyesOf(a), () => eyesOf(b));
const grow = (name, subj, o, rate = .08, t0 = SH[name]) => framedShot({ pose: t => bodiesAt(t, name), subject: subj, ease: false, keys: [{ t: t0, ...o }, { t: endOf(name), ...o, size: o.size * (1 + rate * (endOf(name) - t0)) }] });
const follow = (name, subj, o, n = 4, rate = .06, t0 = SH[name]) => framedShot({ pose: t => bodiesAt(t, name), subject: subj, ease: false, keys: Array.from({ length: n + 1 }, (_, i) => { const t = t0 + (endOf(name) - t0) * i / n; return { t, ...o, size: o.size * (1 + rate * (t - t0)) }; }) });
const face1 = (name, fig, o, behind = 5, t0) => few(grow(name, fig, { ...shotKind('closeUp'), tilt: 0, ...o }, .08, t0), [fig], { behind });
const fromK = (lens, mid) => yawTo(w2(...mid), w2(...lens)), fromH = (lens, mid) => yawTo(h2(...mid), h2(...lens));
const rideBeside = (p, groundAt, o) => { const c = travelCam(t => { const s = p.at(t); return { x: s.x, z: s.z }; }, { ...o, ground: 0 });
  return t => { const v = c(t), s = p.at(t), g = groundAt(s.x, s.z); v.pos.y += g; v.look.y += g; return v; }; };
let RH = null;
const rideH = () => { if (RH) return RH; bodiesAt(SH.rideA + 1, 'rideA'); const s = pR[0].at(SH.rideA + 1), hy = headOf(haldor).y - kGround(s.x, s.z);
  bodiesAt(SH.gate1 + 1, 'gate1'); const he = headOf(env[0]).y - FG; RH = { hy, he, len: 2.4 * 1.68 / 1.4 }; return RH; };
const CAMS = {
  // lay: clip 19's last shot continued (its crowd lens: crowdHold from over the heads, the crane rising .45 m/s, 3.0 s into it at this clip's first frame)
  lay: few(truck(framedShot({ pose: () => kBodies(0), subject: [haldor, corin, lucian, ...qg], keys: [{ t: 0, ...shotKind('crowdHold'), size: .62, facing: yawFrom(.6, .8) }] }), { from: -3.0, up: .45, along: .2, pan: 0 }), [haldor, corin, lucian], { behind: 6 }),
  // lay2: Lucian lays the sheet, from over the altar's west side (his front-left), the sheet's place inside the frame
  lay2: few(fixed([-.9, ALT_TOP + 1.15, 2.15], [3.0, ALT_TOP + .45, 1.9], 40, .03, SH.lay2), [lucian], { behind: 7 }),
  co: face1('co', corin, { size: 1.5, side: 'frontLeft', height: 'chest', headroom: .2 }),
  // stamp: over the altar onto the second sheet and his face (clip 19's stamp lens, 1.3 m over the altar's top, looking down across it); the sheet and the seals below, Corin's blade at the frame's left
  stamp: pushIn(() => ({ pos: P(1.15, ALT_TOP + 1.55, -.95), look: P(2.4, ALT_TOP + .55, 2.0), fov: 46 }), { from: SH.stamp, rate: .04 }),
  low: rackFocus(pushIn(framedShot({ pose: t => bodiesAt(t, 'low'), subject: [haldor, corin], ease: false, keys: [{ t: SH.low, ...shotKind('twoShot'), size: 1.1, tilt: 0, facing: fromK([-1.2, 3.9], [3.2, 3.0]) }, { t: SH.dive, ...shotKind('twoShot'), tilt: 0, size: 1.1 * (1 + .09 * (SH.dive - SH.low)), facing: fromK([-1.2, 3.9], [3.2, 3.0]) }] }), { from: SH.dive, rate: .03 }), { from: corin, to: haldor, at: SH.low + .45, frames: 12, fstop: 1.2 }),
  dive: few(grow('dive', [haldor, bors], { ...shotKind('free'), size: .8, height: 'chest', facing: fromK([.6, .8], [3.2, 5.2]), fov: 46, tilt: 0 }, .05, SH.dive + .3), [haldor, bors], { behind: 5 }),
  look: face1('look', haldor, { size: 1.5, side: 'frontLeft', height: 'chest', headroom: .15 }),
  // host: from behind Qi's party over the platform: Luvale's guard round the altar, her host at the hill's far foot below
  // host: a long lens from behind him over the platform onto Luvale's two blocks at the hill's foot (45 m off, the whole line of 144 men in it), deep focus
  host: pushIn(() => ({ pos: P(4.4, F + 2.7, 9.2), look: P(0, 5.7, -40), fov: 30 }), { from: SH.host, rate: .02 }),
  // storm (rage: the close-up kind's own Dutch tilt, CAMERA S14): "Back to Goldport. NOW!"
  storm: few(follow('storm', haldor, { ...shotKind('closeUp'), size: 1.35, side: 0, facing: yawFrom(-.4, 1), height: 'chest', headroom: .12 }, 4, .06), [haldor], { behind: 4 }),   // (B-36b: the lens from his south-south-west, not south-south-east: qg1 stands at (2.6, 7.7) and its helmet filled the left of the frame, hiding his face for the first half of the line)
  down: few(truck(framedShot({ pose: t => bodiesAt(t, 'down'), subject: [haldor, bors, galen, ...qg], keys: [{ t: SH.down, ...shotKind('crowdHold'), size: .55, facing: yawFrom(-.4, -.9) }] }), { from: SH.down, up: .3, along: .15, pan: 0 }), [haldor], { behind: 7 }),
  // rideA: HORSE S4's beside lens on Haldor, the company behind; rideB: a close from ahead on his face like thunder (travelCam aim 1; the rage's tilt)
  rideA: (t, k) => { const H = rideH(), c = rideBeside(pR[0], kGround, { side: 1, dist: 3.6 * H.hy, height: .37 * H.hy, lookUp: .6 * H.hy, fov: 33, ahead: .5 * H.len, gain: 0, from: SH.rideA })(t); return Camera.fewSharp(c, [eyesOf(haldor)], { behind: 6 }); },
  rideB: (t, k) => { const H = rideH(), c = rideBeside(pR[0], kGround, { side: -1, dist: 1.0 * H.hy, height: .55 * H.hy, lookUp: .62 * H.hy, fov: 34, ahead: 3.0 * H.len, aim: 1, gain: 0, tilt: 7, from: SH.rideB })(t); return Camera.fewSharp(c, [eyesOf(haldor)], { behind: 4 }); },
  // wr0: the room from its south-west corner, high, the crane's slow rise (clip 21's wide); wr1: the rant (rage tilt); wr2: Galen stepping in
  wr0: few(truck(framedShot({ pose: t => bodiesAt(t, 'wr0'), subject: [haldor, msg, galen], keys: [{ t: SH.wr0, ...shotKind('crowdHold'), size: .5, facing: fromH([-5.4, 14.8], [-1.2, 10]), height: 2.2, fov: 52 }, { t: SH.knife, ...shotKind('crowdHold'), size: .56, facing: fromH([-5.0, 14.6], [-1.2, 10]), height: 2.0, fov: 52 }] }), { from: SH.wr0, up: .2, along: .1, pan: 0 }), [haldor, msg], { behind: 6 }),
  knife: few(pushIn(() => ({ pos: P(2.75, F + 1.62, .55), look: P(2.75, F + 1.45, 3.2), fov: 30 }), { from: SH.knife, rate: .3 }), [haldor], { behind: 3 }),
  wr1: few(follow('wr1', haldor, { ...shotKind('closeUp'), size: 1.5, side: 0, facing: fromH([-6.2, 8.9], [-1.9, 8.75]), height: 'chest', headroom: .12, tilt: 8 }, 3, .04), [haldor], { behind: 4 }),
  wr1b: few(grow('wr1b', haldor, { ...shotKind('closeUp'), size: 1.5, side: 0, facing: fromH([4.5, 9.6], [-2.8, 8.7]), height: 'chest', headroom: .12, tilt: 8 }, .06), [haldor], { behind: 4 }),
  fld1: (t, k) => FW_.camStand(t, k, SH.fld1), patch: (t, k) => FW_.camPatch(t, k, SH.patch), leave: (t, k) => FW_.camLeave(t, k),
  wr2: few(fixedH([-.4, FW + 1.55, 5.0], [-.4, FW + 1.3, 9.6], 42, .02, SH.wr2), [galen, haldor], { behind: 6 }),
  stop: (() => { const c = two(grow('stop', [galen, haldor], { ...shotKind('twoShot'), size: 1.0, side: 'frontRight', facing: yH(GW1, HP), x: -.05, headroom: .18, margin: .12, tilt: 0 }, .09, SH.stop + .3), galen, haldor); return (t, k) => c(t, k); })(),
  h1: face1('h1', haldor, { size: 1.5, side: 'frontLeft', height: 'chest', headroom: .15 }),
  gal: face1('gal', galen, { size: 1.5, side: 'frontRight', height: 'chest', headroom: .2 }),
  h2: face1('h2', haldor, { size: 1.6, side: 'frontLeft', height: 'chest', headroom: .15 }),
  map: pushIn(() => ({ pos: PG(-1.25, TOP + 1.1, 12.9), look: PG(-1.25, TOP + .1, 10.2), fov: 44 }), { from: SH.map, rate: .04 }),
  gal2: face1('gal2', galen, { size: 1.4, side: 'frontRight', height: 'chest', headroom: .2 }),
  throat: face1('throat', haldor, { size: 1.6, side: 'frontLeft', height: 'chest', headroom: .15 }, 4),
  eyes: face1('eyes', galen, { size: 1.9, side: 'frontRight', height: 'eye', headroom: .2, margin: .1 }, 4),
  maplook: pushIn(() => ({ pos: PG(-1.25, TOP + .6, 12.5), look: PG(-1.25, TOP + .15, 10.2), fov: 36 }), { from: SH.maplook, rate: .08 }),
  slam: few(grow('slam', haldor, { ...shotKind('free'), size: .85, height: 'chest', side: 0, fov: 40, tilt: 0, also: [DEED_T] }, .05), [haldor], { behind: 4 }),
  give: face1('give', haldor, { size: 1.45, side: 0, facing: fromH([-1.8, 11.4], [-1.1, 9.4]), height: 'chest', headroom: .15 }),   // (B-36b: the lens farther round to his right, 55 degrees off his front, so the messenger walking in at the east end is out of the picture)
  // give2: the whole kept word (60.5-64.0: "I," 60.5, "Haldor of Qi," 61.25, "keep my word!" 63.0) on his face, from his front right (42 degrees off his front, 1.9 m), so the messenger (the take-up at 60.5, upright at the table's east end) is out of the picture but for his hand at the right edge
  give2: few(fixedH([-1.5, FW + 1.5, 11.3], [-1.1, FW + 1.6, 9.4], 34, .02, SH.give2), [haldor], { behind: 4 }),
  // gallop: out of the gate along the sand road from ahead, the gate behind him (travelCam aim 1); gate1-3: the speaking envoy followed by HORSE S4's canter lens, the middle one and the last from ahead (each banner in its rider's fist)
  gallop: (t, k) => { const c = travelCam(s => { const q = pM.at(s); return { x: q.x, z: q.z }; }, { side: 1, dist: 1.9, height: 1.9, ground: FG, lookUp: 1.9, ahead: 11, aim: 1, gain: 0, fov: 34, from: SH.gallop })(t); return Camera.fewSharp(c, [eyesOf(msg)], { behind: 5 }); },
  gate1: (t, k) => { const H = rideH(), c = rideBeside(pE[0], () => FG, { side: -1, dist: 3.4 * H.he, height: .38 * H.he, lookUp: .62 * H.he, fov: 33, ahead: .41 * H.len, gain: 0, from: SH.gate1 })(t); return Camera.fewSharp(c, [eyesOf(env[0])], { behind: 4 }); },
  gate2: (t, k) => { const H = rideH(), c = rideBeside(pE[1], () => FG, { side: -1, dist: .9 * H.he, height: .55 * H.he, lookUp: .6 * H.he, fov: 34, ahead: 3.2 * H.len, aim: 1, gain: 0, tilt: 0, from: SH.gate2 })(t); return Camera.fewSharp(c, [eyesOf(env[1])], { behind: 4 }); },
  gate3: (t, k) => { const H = rideH(), c = rideBeside(pE[2], () => FG, { side: 1, dist: .35 * H.he, height: .55 * H.he, lookUp: .6 * H.he, fov: 34, ahead: 3.2 * H.len, aim: 1, gain: -.6, tilt: 0, from: SH.gate3 })(t); return Camera.fewSharp(c, [eyesOf(env[2])], { behind: 4 }); },
};
Object.assign(CAMS, GI.cams);
const QS = new URLSearchParams(location.search);
const OV = Object.fromEntries((QS.get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));
for (const [n, v] of Object.entries(OV)) CAMS[n] = (['gate', 'war', 'gallop'].includes(placeOf(n)) ? fixedH : fixed)(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
const SUBJ = { lay: [haldor, corin, lucian], lay2: [lucian], co: [corin], stamp: [haldor], low: [haldor, corin], dive: [haldor, bors], look: [haldor], host: [haldor], storm: [haldor], down: [haldor], rideA: [haldor], rideB: [haldor], wr0: [haldor, msg], knife: [haldor, corin], wr1: [haldor],
  wr1b: [haldor], fld1: () => FW_.subject(), patch: () => FW_.subject(), leave: () => FW_.subject(), wr2: [galen, haldor], stop: [galen, haldor], h1: [haldor], gal: [galen], h2: [haldor], map: [haldor], gal2: [galen], throat: [haldor], eyes: [galen], maplook: [haldor], slam: [haldor], give: [haldor], give2: [haldor], gallop: [msg], gate1: env, gate2: env, gate3: env };
for (const n of HOLDS) SUBJ[n] = GI.subject(n);
const CLOSE = ['co', 'look', 'storm', 'wr1', 'wr1b', 'h1', 'gal', 'h2', 'gal2', 'throat', 'eyes', 'give', 'give2', 'rideB'];
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const o = CAMS[shot.name](t, k); return o.lens ? o : deep(o); } }));
const rig = createLookRig(stage, { default: 'natural' });
const lookOf = sh => { const p = placeOf(sh.name);
  if (REALM_SHOTS[sh.name]) return GI.look(sh.name, { subject: SUBJ[sh.name] });
  if (p === 'war') return { name: 'natural', time: 'day', sun: SUN_IN, subject: SUBJ[sh.name], sources: sets.lightSources, close: CLOSE.includes(sh.name), exposure: .85 };
  return { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: 1.0 }; };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: lookOf(sh) })));

compactCast(cast, { skipHidden: true });
const KEY = name => { const p = placeOf(name); return p === 'war' ? 'e2War' : p === 'field' ? FIELD_KEY : p === 'gate' ? 'e2Gate' : 'e2Kestrel'; };
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 2020, ...MIX, ...opts });
{ // Corin's blade is solved on every frame from the first on; the first frame's solve is made here so the lenses frame him as he will stand
  showFor('lay'); kBodies(0); }
await director.mount({ shots: litShots, light: pk.light((site, t) => sets.light(site, t, KEY(shotAt(t).name))), directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 17's)
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS', 'DANDELION', 'POPPY', 'FERN', 'DEAD_BUSH'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id) && !K.isPlant(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of cast) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit && !(a === haldor && ((t >= E.PICK - .1 && t <= E.DOWN + .5) || (t >= E.PUT - .3 && t <= T_DEED + .2)))) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
// the fist-grip probe (B-36): on each frame, for every held thing (a child of a hand with userData.hold, and the deeds in the messenger's fist), how far its pole or body is from the fist (metres; 0: the fist is on it)
const boxGap = (a, b) => hypot(max(0, a.min.x - b.max.x, b.min.x - a.max.x), max(0, a.min.y - b.max.y, b.min.y - a.max.y), max(0, a.min.z - b.max.z, b.min.z - a.max.z));
const poleOf = g => { let best = null; g.traverse(o => { if (o.isMesh && o.geometry?.parameters?.height > 2.5 && o.geometry.type === 'BoxGeometry') best = o; }); return best; };
const _lq = new T.Quaternion(), _lv = new T.Vector3(), leanOf = o => { o.getWorldQuaternion(_lq); _lv.set(0, 1, 0).applyQuaternion(_lq); return +(Math.acos(Math.min(1, Math.max(-1, _lv.y))) * 180 / Math.PI).toFixed(1); };
async function heldProbe({ from = 0, to = END, step = 1 / 6, times } = {}) {
  const rows = [], ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (const t of ts) { window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const f of everyone) { if (!f.visible) continue; for (const side of ['L', 'R']) { const h = f['hand' + side]; if (!h) continue;
      for (const p of h.children) { if (!p.userData?.hold || !p.visible) continue; const pole = poleOf(p), pb = new T.Box3().setFromObject(pole ?? p), fb = fistBox(f, side); rows.push({ t, who: f.name, side, thing: p.name || p.userData.hold, gap: +boxGap(pb, fb).toFixed(3), lean: p.userData.hold === 'upright' ? leanOf(p) : 0 }); } } }
    if (FW_.grip.visible && FW_.guard.visible) rows.push({ t, who: 'guard0', side: 'R', thing: 'Qi banner (field)', gap: +boxGap(new T.Box3().setFromObject(FW_.grip), fistBox(FW_.guard, 'R')).toFixed(3), lean: leanOf(FW_.grip) });
    if (msg.visible && t >= E.MSG - .2 && t < E.MSG + 1.0) rows.push({ t, who: 'messenger', side: 'R', thing: 'reach (m short)', gap: +(pM_.last?.R?.short ?? 0).toFixed(3) });
    if (haldor.visible && t >= E.PUT - .2 && t < E.PUT + .8) rows.push({ t, who: 'haldor', side: 'L', thing: 'reach (m short)', gap: +(pH.last?.L?.short ?? 0).toFixed(3) });
    if (deeds.visible && msg.visible && t >= E.MSG + 20 / 30) { const pb = new T.Box3().setFromObject(deeds), fb = fistBox(msg, 'R'); rows.push({ t, who: 'messenger', side: 'R', thing: 'deeds', gap: +boxGap(pb, fb).toFixed(3) }); } }
  return rows;
}
Object.assign(window.pilot, { checkSolids: checkBlocks, heldProbe, solidsAllow: [
  { a: 'corin', b: 'haldor', from: 0, to: E.LOWER, why: "Corin's hand holds Haldor's sleeve and the blade's point rests under his chin (clip 19's end, held through the seal)" }], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, haldor, galen, bors, lucian, corin, msg, qg, lg, env, swC, swQ, skin, bodiesAt, deeds, sheet1, sheet2, sealQ, sealL, banners, hE, hM, hR, pE, pM, pR, FW_, GI, HOST, poseAt: t => directors.war(t) } });
