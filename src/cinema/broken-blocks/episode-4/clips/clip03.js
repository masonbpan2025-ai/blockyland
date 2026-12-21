import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn } from '../../../cineShots.js';
import { impactCam } from '../../../cineCamera.js';
import * as FS from '../../../cineFigureSurface.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as SF from '../../../cineSwordFight.js';
import * as C from '../../../brokenCastGemini4.js';
import * as E2 from '../../episode-2/cast.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeField, LIGHT as RW_LIGHT } from './redwater/field.js';
import { staffClear } from '../../episode-3/clips/staffClear.js';
import { yardCast, makeYard, YARD_LIGHT, yardPlans, yardEdit, yardSceneLight } from './clip03/flash.js';
import { buildTemplates, createHosts, createWakes } from './redwater/hosts.js';
import * as RB from './redwater/battle.js';
import * as WD from './redwater/waders.js';
import { bannerGroup, CHU_BANNER, openBook, placeBook } from './redwater/props.js';
import { E, END, FPS, FRAMES, LINES, MARCH, RW0, S, SHOTS } from './clip03/timeline.js';
import { MIX, makeSound } from './clip03/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 3 (I.2a, the Redwater), the full order, 2026-12-18. The battle's field, hosts and clock are the shared module's (clips/redwater/: field.js, hosts.js, battle.js, props.js), so clips 3-6 draw
// the same men in the same places. Every moment is its skill's: Chu's column is crowd-shots' `marching` on the ford's line (CROWD S10-S12), boards raised over the heads of the men in the water (the
// alliance-rush test's board overhead, ActsC `up`), wading at half a metre a second; Sorrel's line is crowd-shots' `standing`; the big view craned down into the few at the column's head is S10-S11's
// `craneInto` with `fewSharp`; the line-up is camera-shots' S2 travelling along the rank as the alliance-rush test's rollCall; the look out from under the board is archery S4's `peek`; Milo's point at the river is arm-acting's
// G3 (`point`, straight arm, the jab on the words), Sorin's point at the page is G4 (`point`, extend .72), his bonk is G14's jab (cineGesture punch's jab keys, copied for his right hand, the book in
// it); the open book is I-2 (props.js), the white water round every wader I-1 (hosts.js createWakes); the faces are facial-acting's (faceScript), the light cinematic-look's natural overcast (N2).
// (B-06, 2026-12-19) The opening on Chu's deck: episode 1's chu place (its stilt fortress over the mangrove swamp) built in the same world, a wide with a move on the hold, Cyrus and Zoltan
// in FACE S6's two-shot, the FLASH of clip 2's hero shot (CAM S12, clip03/flash.js: clip 2's own year, lens and time, imported), Cyrus's staff levelled north (ARM G3, the staff in his
// left fist, turned off the forearm by episode 3's staffClear), the march (CROWD S10: the Redwater's own column days before, on the south bank's approach, on its own clock).
yardSceneLight();
const field = await makeField({ places: ['chu', 'qi'], edit: yardEdit, plans: yardPlans(), lights: { deck: [RW_LIGHT, 'e4Deck'], yard: YARD_LIGHT } });
K.SCENE_LIGHT.e4Deck = { focus: K.placeAt('chu', [-80, 6, 40]), fogNear: 60, fogFar: 320, horizon: RW_LIGHT.horizon, shadow: 30 };   // (the deck is N2 overcast as the battle: CONTINUITY section 4)
const { stage, scene, at, W2, OX, OZ, standY, wadeY, SURFACE, KNOLL } = field;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const bump = (a, b, c, d, t) => smooth(a, b, t) * (1 - smooth(c, d, t));
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                       // (a figure at yaw 0 faces -z, north: forward = -(sin yaw, cos yaw))
const rwOf = t => t + RW0;

// ================================================================== the cast (cast.html's figures, made by the same calls; the few in the hosts are their kinds with their own faces)
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const entryOf = id => CAST.find(e => e.id === id);
async function build(id, name, make = null) { const { figure } = await buildEntry(make ? { ...entryOf(id), make } : entryOf(id)); figure.name = name; return figure; }
const [sorin, milo, zoltan, horse] = await Promise.all([build('sorinDuke', 'sorin'), build('milo', 'milo'), build('zoltan', 'zoltan'), build('chuWarhorse', 'zoltanHorse')]);
const LINE = await Promise.all([4, 5, 6].map((k, i) => build('sorrelSoldier0', `sorrel${i}`, () => E2.sorrelSoldier(k))));
const HEAD = await Promise.all([1, 2, 3].map((k, i) => build('chuSwordsman0', `chu${i}`, () => strip(C.bogBoatman(k), KIT_PROPS))));
const bearer = await build('chuSwordsman0', 'bearer', () => strip(C.bogBoatman(5), KIT_PROPS));
{ const s = bearer.props.sword; s?.parent?.remove(s); delete bearer.props.sword; }   // (his right hand holds the banner's pole)
const cyrus = await build('cyrus', 'cyrus');                       // (King Cyrus of Chu, first seen here: Vira's staff in his left fist, B-05)
const Y = await yardCast();                                        // (the FLASH's figures: clip 2's year, made by the same calls)
horse.visible = true; scene.add(horse);
// the black warhorse (2026-12-18, the critics: "a flat black cutout"): character-surface's floor raised on its coat (each colour lit faintly from within in its
// own hue), so its legs, head and saddle read in the overcast
const HORSE_FLOOR = (() => { let n = 0; horse.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.userData?.surfaceFloor) { m.emissiveIntensity = 4.2; n++; } });
  if (!n) n = FS.floorMaterials(horse, { level: .3 });
  if (!n) horse.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.emissive && m.color) { m.emissive.copy(m.color).multiplyScalar(.45); n++; } });
  return n; })();
const cast = [sorin, milo, zoltan, ...LINE, ...HEAD, bearer, cyrus, ...Y.figures];
const story = { id: 'broken-blocks-4-clip03', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon · The Redwater', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.CLONK + .2, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .32, 0)); };   // (the middle of the head: 2026-12-18, the critics' round)
const yard = await makeYard({ scene, act, upper, REST, Y });

// ================================================================== the marks (the Redwater's own coordinates: x east, z south; the knoll's top y 8, the banks y 4, the riverbed y 2)
const TOP = KNOLL.top, BANK = 4;
const SO = [-48.4, -55.7], FORD = [-4, 0];                                    // Sorin on the knoll's top, looking over his line at the ford
const FW = (() => { const dx = FORD[0] - SO[0], dz = FORD[1] - SO[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; })(), RT = [-FW[1], FW[0]];
const YAW_S = yawToward(...FW);
const off = (p, r, f) => [p[0] + RT[0] * r + FW[0] * f, p[1] + RT[1] * r + FW[1] * f];
const MI = off(SO, 1.25, .25);                                                // Milo at his right, a quarter step ahead, 1.25 m off (FACE S6's court gap; was .9: his pauldron in Sorin's arm. 2026-12-18)
const Mk = (xz, yaw, y) => { const [wx, wz] = W2(xz[0], xz[1]); return { x: wx, z: wz, yaw, y }; };
const FWv = V(FW[0], 0, FW[1]), RTv = V(RT[0], 0, RT[1]);
// Sorrel's line: the three in the middle of its front rank are full figures (CAM S2's line-up); the copies they stand in for are not drawn
const LINE_IDS = ['sorInf:12', 'sorInf:13', 'sorInf:14'], LINE_SET = new Set(LINE_IDS), LINE_AT = LINE_IDS.map(id => RB.sorrelSpot(id));
// the column's head: files 2-4 of its first rank are full figures (the few the crane comes down to)
const HEAD_SLOTS = [2, 3, 4].map(c => RB.COLUMN_SLOTS.find(s => s.row === 0 && s.col === c)), HEAD_SET = new Set(HEAD_SLOTS.map(s => s.id));
// Zoltan on the far bank by the ford, his banner's bearer at his right
const ZO = [9.2, 19.6], YAW_Z = .35, ZF = [-Math.sin(YAW_Z), -Math.cos(YAW_Z)], ZR = [-ZF[1], ZF[0]];
const BE = [ZO[0] + ZR[0] * 2.0 - ZF[0] * .6, ZO[1] + ZR[1] * 2.0 - ZF[1] * .6];
// the river as Milo points at it: the middle of the column in the water
const RIVER = t => P(FORD[0], SURFACE + .4, RB.headZ(rwOf(t)) + 6);

// ================================================================== Sorin: the book in his right fist (closed); at the gasp it comes up to his reading place, palm up, and flips open (I-2); his left hand points at the page (G4);
// it snaps shut and his right hand jabs it at Milo's helmet (G14's jab), then goes back to rest
let AIM = null, READ = null, HIT = null, HS = null, HU = null, HSL = null, FIT = null;
const BOOK = openBook(scene);
const LEAD = .296;                                                            // (the shut book's head end before his fist: gripped at its tail, 0.31 long)
// his body on the CLONK frame (punch's body keys turned to his right, where Milo stands: the lean, a turn toward him, and a tip toward him as far as the fist needs, fit())
const REACH = { lean: .12, spine: .05, twist: -.1, tilt: -.06, headPitch: -.03, look: () => headOf(milo), lookAmt: .7 };
const GUARD_B = { lean: .08, spine: .05, twist: -.05, tilt: -.03, headPitch: -.03, look: () => headOf(milo), lookAmt: .6 };
const pageAt = () => BOOK.userData.page(-1, .3);   // (the left page's near half: the line he reads)
const MILO_IN = { tilt: .08, lean: .03 };   // (Milo leans in toward him as he reads the rule out, to the CLONK: the sign set in fit())
function fit() {
  // the sign of a tip to a figure's right (toward Milo for Sorin): measured on the posed figure, not assumed
  const shX = tl => { act(sorin, Mk(SO, YAW_S, TOP), .5, { ...idleS(.5), y: TOP, tilt: tl }); sorin.updateMatrixWorld(true); return sorin.armR.getWorldPosition(V(0, 0, 0)).dot(RTv); };
  const TS = shX(.2) > shX(-.2) ? 1 : -1; REACH.tilt = TS * .06; GUARD_B.tilt = TS * .03; MILO_IN.tilt = -TS * .08;
  sorinAct(.5); miloAct(.5);
  for (const f of [sorin, milo]) f.updateMatrixWorld(true);
  const sh = sorin.armR.getWorldPosition(V(0, 0, 0));
  READ = sh.clone().addScaledVector(FWv, .36).addScaledVector(RTv, -.15).add(V(0, -.46, 0));   // (0.1 lower than the book: it rests on the palm, BOOK_ON; 2026-12-18)
  // the bonk's mark (2026-12-18, the critics: "the book stops short of the helmet"; Milo leaning in, MILO_IN): the helmet's own surface, where a ray from above his right shoulder
  // to the middle of Milo's head at the CLONK meets it; the fist's mark is that point less the book's length before the fist
  // ... and he reaches it: the fist's middle onto HIT, his body tipping to his right toward Milo (to 0.24 rad) if the straight arm (punch's .99 of its length)
  // is short, and Milo leaning in to listen (MILO_IN, 0.08 to 0.14 rad); Milo's face is on (its look turns his head), as in the frame
  let gap = 0, hitM = null;
  for (let j = 0; j < 6; j++) {
    miloAct(E.CLONK); milo.updateMatrixWorld(true); face.apply(E.CLONK, ['milo'], { headShare: .22 }); holdRoll(milo.head); milo.updateMatrixWorld(true);
    const hc = headOf(milo), from = sh.clone().add(V(0, .2, 0)), occ = []; HU = hc.clone().sub(from).normalize();
    milo.traverse(m => { if (m.isMesh && m.visible) occ.push(m); });
    hitM = new T.Raycaster(from, HU, 0, from.distanceTo(hc) + .3).intersectObjects(occ, false).find(h => h.point.distanceTo(hc) < .4);
    HS = hitM ? hitM.point.clone() : hc.clone().addScaledVector(HU, -.2); HSL = milo.head.worldToLocal(HS.clone());
    HIT = HS.clone().addScaledVector(HU, -(LEAD + .012)); AIM = HIT.clone();
    // the arm's mark moved until the fist's own middle is on HIT (the arm kit places its hand point, not the fist's middle); past the straight arm, the tip
    for (let i = 0; i < 12; i++) { sorinAct(E.CLONK); const F = handOf(sorin, 'R'); gap = F.clone().addScaledVector(HU, LEAD).distanceTo(HS); if (gap < .015) break; AIM.add(HIT.clone().sub(F)); if (i >= 4) REACH.tilt = TS * Math.min(.24, Math.abs(REACH.tilt) + gap / 1.3); }
    if (gap < .015) break;
    MILO_IN.tilt = -TS * Math.min(.14, Math.abs(MILO_IN.tilt) + gap * .9);
  }
  // G4: his left hand's point at the page stops short of it, the forearm on the line to it (its reach measured with the book on his palm)
  sorinAct(E.PAGE + .9); props(E.PAGE + .9); sorin.updateMatrixWorld(true);
  const pp = pageAt(), shL = sorin.armL.getWorldPosition(V(0, 0, 0)), aD = G.armDims(sorin), arm = aD.R * (aD.s ?? 1), ext = clamp((shL.distanceTo(pp) - .11) / arm, .45, .97);
  ps.add(E.PAGE, G.point(sorin, { side: 'L', at: pageAt, extend: ext, hold: PAGE_HOLD, lean: .05 }));
  const r2 = v => v.toArray().map(x => +x.toFixed(2));
  FIT = { read: r2(READ), hit: r2(HIT), aimOff: +AIM.distanceTo(HIT).toFixed(3), hs: r2(HS), rayHit: !!hitM, gap: +gap.toFixed(3), tilt: +REACH.tilt.toFixed(3), tiltSign: TS, miloIn: +MILO_IN.tilt.toFixed(3), ext: +ext.toFixed(2), pageD: +shL.distanceTo(pp).toFixed(2), arm: +arm.toFixed(2), heads: +headOf(sorin).distanceTo(headOf(milo)).toFixed(2), horseFloor: HORSE_FLOOR };
  console.info('clip03 fit', JSON.stringify(FIT));
}
const bonkGap = () => { if (!HS) return null; milo.updateMatrixWorld(true); return handOf(sorin, 'R').addScaledVector(HU, LEAD).distanceTo(milo.head.localToWorld(HSL.clone())); };
const ps = G.perform(sorin);
const UPF = 10, HOLDF = Math.round((E.JAB - E.OPEN) * FPS), GUARD_R = [-.06, .3, .44], COCK_R = [-.02, .38, .3], POLE = [.3, -1, .12];   // (the guard and the cock higher than punch's: the jab comes down onto the helmet, not across his face)
const readKey = { world: () => READ, hand: { palm: 'up' }, elbow: 'down' };
const miloHead = () => headOf(milo);
const bookG = { R: [
  { f: 0, rest: true },
  { f: UPF, ...readKey, ease: 'inout', bow: .06, drag: .5 },
  { f: HOLDF, ...readKey, drag: 0 },
  // (cineGesture punch's jab, its lead hand's keys from the guard on: the guard, the cock back, the strike at the spot, held two frames, back to the guard; then down to rest)
  { f: HOLDF + 6, arm: GUARD_R, elbow: POLE, ease: 'inout', bow: 0, drag: .3 },
  { f: HOLDF + 8, arm: COCK_R, elbow: POLE, ease: 'soft', bow: 0, live: 0 },
  { f: HOLDF + 11, world: () => AIM, ease: 'in', bow: 0, elbow: [.4, -1, 0], drag: 0, max: .99 },
  { f: HOLDF + 13, world: () => AIM, drag: 0, max: .99 },
  { f: HOLDF + 18, arm: GUARD_R, elbow: POLE, ease: 'out', bow: 0 },
  { f: HOLDF + 36, rest: true, ease: 'inout', bow: .06, poleLead: 2 }],
  body: [{ f: HOLDF - 4, v: {} }, { f: HOLDF + 6, v: GUARD_B, ease: 'inout' }, { f: HOLDF + 11, v: REACH, ease: 'in' }, { f: HOLDF + 13, v: REACH },
    { f: HOLDF + 18, v: GUARD_B, ease: 'out' }, { f: HOLDF + 40, v: {}, ease: 'inout' }],
  marks: { read: UPF, shut: HOLDF, hit: HOLDF + 11 }, frames: HOLDF + 36 };
ps.add(E.OPEN, bookG);
const PAGE_HOLD = Math.round((E.PAGE_BACK - E.PAGE) * FPS) - 14;   // (the point at the page is added in fit(): its reach is measured on the posed figure)
const idleS = live(31, A.addPose(REST, { lean: .02, headPitch: .04 }), .04);
function sorinAct(t) {
  const gasp = bump(E.LINE_SO - .05, E.LINE_SO + .12, E.LINE_SO + .5, E.LINE_SO + 1.1, t);
  const base = { ...idleS(t) }; base.lean = (base.lean ?? 0) - .07 * gasp; base.headPitch = (base.headPitch ?? 0) + .06 * gasp;
  const w = Mk(SO, YAW_S, TOP), q = ps.pose(t, w, { ...base, y: TOP });
  // (2026-12-18, the lead's look: "keep his head's pitch to a natural look-down"): while he reads, the head bowed no more than 0.18 rad; the eyes do the rest
  const rd = bump(E.OPEN, E.OPENED, E.PAGE_BACK, E.JAB, t); if (rd > 0 && (q.headPitch ?? 0) < -.18) q.headPitch = T.MathUtils.lerp(q.headPitch, -.18, rd);
  act(sorin, w, t, q);
}

// ================================================================== Milo: his sword hand's straight-arm point at the river (G3, the jab on "stuck waist-deep"); at the CLONK he flinches (shoulders up, head down, a lean away)
const pm = G.perform(milo);
const POINT_HOLD = Math.round((E.POINT_BACK - E.POINT) * FPS) - 14;
pm.add(E.POINT, G.point(milo, { side: 'R', at: () => RIVER(E.POINT + 1), jab: true, hold: POINT_HOLD }));
// (2026-12-18, the lead's look: "his answer is slight": the head knocked away from the book on the hit frame (body-acting's answer to a blow: the head
// turned and bowed away from the side struck, the shoulders up, the body leant and turned away), then the flinch held and let go; no head roll)
pm.add(E.PAGE_BACK, (() => { const CL = Math.round((E.CLONK - E.PAGE_BACK) * FPS); return { body: [{ f: 0, v: {} }, { f: 14, v: MILO_IN, ease: 'inout' }, { f: CL, v: MILO_IN }, { f: CL + 10, v: {}, ease: 'out' }], frames: CL + 10 }; })());
const KNOCK = { headYaw: -.34, headPitch: -.16, lean: -.09, twist: -.1, tilt: -.05, shrugL: .12, shrugR: .08 };
const FLINCH = { headYaw: -.16, lean: -.07, headPitch: -.14, shrugL: .08, shrugR: .08 };
// (2026-12-18, the lead's look after the fix: "his head stays rolled to 46.5"): the head upright again 16 frames after the CLONK (45.0), the shoulders and the lean let go after it
const RECOVER = { lean: -.04, shrugL: .05, shrugR: .05, headYaw: -.04 };
pm.add(E.CLONK, { body: [{ f: 0, v: {} }, { f: 1, v: KNOCK, ease: 'out' }, { f: 8, v: FLINCH, ease: 'inout' }, { f: 16, v: RECOVER, ease: 'inout' }, { f: 40, v: {}, ease: 'inout' }], marks: { in: 1 }, frames: 40 });   // (the knock on the frame after the hit: the answer on the hit)
const idleM = live(43, A.addPose(REST, { lean: .05, headPitch: .02 }), .05);
const SWORD = milo.props.sword ?? null, SQ0 = SWORD?.quaternion.clone();
function bladeAxis(o) {   // the held blade's long axis in its own frame, toward its tip (its far end from the grip)
  o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), box = new T.Box3();
  o.traverse(m => { if (m.isMesh && m.geometry) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); } });
  const ext = [box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z], i = ext.indexOf(Math.max(...ext)), k = ['x', 'y', 'z'][i], v = V(0, 0, 0); v[k] = Math.abs(box.max[k]) >= Math.abs(box.min[k]) ? 1 : -1; return v;
}
let SAX = null;
const swordK = t => smooth(E.POINT + 3 / FPS, E.POINT + 10 / FPS, t) * (1 - smooth(E.POINT_BACK, E.POINT_BACK + 9 / FPS, t));
function alignSword(t) {
  if (!SWORD) return; SWORD.quaternion.copy(SQ0); const k = swordK(t); if (k <= 0) return;
  SAX ??= bladeAxis(SWORD);
  milo.updateMatrixWorld(true);
  const dir = milo.handR.getWorldPosition(V(0, 0, 0)).sub(milo.armR.getWorldPosition(V(0, 0, 0))).normalize();
  const qw = SWORD.getWorldQuaternion(new T.Quaternion()), cur = SAX.clone().applyQuaternion(qw);
  const target = SWORD.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromUnitVectors(cur, dir).multiply(qw));
  SWORD.quaternion.slerp(target, k);
}
function miloAct(t) { const w = Mk(MI, YAW_S, TOP), q = pm.pose(t, w, { ...idleM(t), y: TOP }); act(milo, w, t, q); alignSword(t); }

// ================================================================== Sorrel's three in the line-up: in their ranks, facing the river, the cast page's carry (sword and board), each his own idle
const idleL = LINE.map((f, i) => live(61 + i, A.addPose(REST, { lean: .03 }), .05));
function lineAct(t) { LINE.forEach((f, i) => { const s = LINE_AT[i], [x, z] = W2(s.x, s.z); act(f, { x, z, yaw: s.yaw, y: standY(s.x, s.z) }, t, { ...idleL[i](t), y: standY(s.x, s.z) }); }); }

// ================================================================== the column's head: three full figures wading in their copies' places (cineGait's route: the feet step on the riverbed), boards over their heads (ActsC `up`);
// the middle one looks out from under his board at the north bank (archery S4's `peek`)
const spotAt = (slot, t) => { const s = RB.columnSpot(slot, rwOf(t)); return { ...s, z: s.z - WD.HEAD_GAP }; };   // (CROWD S11: the few a stride and more ahead of their rank)
const headRoutes = HEAD_SLOTS.map((slot, i) => { const a = spotAt(slot, -4), b = spotAt(slot, END + 4); return route(timed(-4, END + 4, [W2(a.x, a.z), W2(b.x, b.z)], { yaw: 0 }), { leg: HEAD[i] }); });
const UP = HEAD.map((f, i) => upper(WD.boardUp(f, i)));                       // (the shared module's: A's `up`, the sword arm seated; 2026-12-18, the critics: the high guard's right arm pulled the shoulder off)
const BROW = upper(WD.boardBrow(HEAD[1]));
const idleH = HEAD.map((f, i) => live(71 + i, UP[i], .03)), idleBrow = live(74, BROW, .025);
const browK = t => smooth(S.peek - .1, S.peek + .25, t) * (1 - smooth(S.zoltan + .2, S.zoltan + .8, t));   // (the board down before his face for the look out; up again after the cut away)
const peekK = t => smooth(E.PEEK, E.PEEK + 8 / FPS, t) * (1 - smooth(S.zoltan + .1, S.zoltan + .6, t));      // (archery S4: the head up over the rim in 8 frames)
function headAct(t) {
  HEAD.forEach((f, i) => {
    const w = headRoutes[i](t), y = wadeY(w.z - OZ); let q = { ...idleH[i](t), y };
    if (i === 1) { const b = browK(t); if (b > 0) q = { ...A.blendPose(q, idleBrow(t), b, f), y }; const pk = WD.peekPose(peekK(t)); delete pk.hips; q = A.addPose(q, pk); }
    act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y }, t, q);
  });
}
const headWakes = t => HEAD.map((f, i) => { const w = headRoutes[i](t); return { x: w.x - OX, z: w.z - OZ, yaw: w.yaw, phase: (w.phase ?? 0) * 2 * PI, speed: .5 }; });

// ================================================================== Zoltan on his black horse on the far bank (a halt: the horse stands), the reins in his left fist; his bearer beside him, the banner upright in his right fist
const zPath = R.ridePath([[-9, ...W2(ZO[0] - ZF[0] * 5, ZO[1] - ZF[1] * 5)], [-3, ...W2(...ZO), { stop: true }], [END + 3, ...W2(...ZO), { stop: true }]], { groundAt: (x, z) => standY(x - OX, z - OZ), horse, yaw0: YAW_Z });
let tNow = 0;
const mount = R.createMount(horse, zoltan, q => { const { x, z, yaw, ...rest } = q; act(zoltan, { x, z, yaw }, tNow, rest); });
function zoltanAct(t) { tNow = t; mount.ride(zPath.at(t), { path: zPath, hands: 'left', extra: { armR: [.12, .24], elbowR: .3 } }); }   // (his sword arm at rest at his side, the blade down outside the horse's flank: no arm move the story does not name)
const BANNER = bannerGroup(CHU_BANNER.cloth, CHU_BANNER.trim); scene.add(BANNER);
const pb = G.perform(bearer), BFW = V(ZF[0], 0, ZF[1]), BRT = V(ZR[0], 0, ZR[1]);
const POLE_FIST = () => { const [x, , z] = at(BE[0], 0, BE[1]); return V(x, BANK + .98, z).addScaledVector(BRT, .3).addScaledVector(BFW, .24); };
G.hold(pb, 0, 'R', { world: POLE_FIST, elbow: 'down' });
const idleB = live(81, REST, .04);
function bearerAct(t) {
  const w = Mk(BE, YAW_Z, BANK), q = pb.pose(t, w, { ...idleB(t), y: BANK }); act(bearer, w, t, q);
  const p = handOf(bearer, 'R'); BANNER.position.set(p.x, p.y - .3, p.z); BANNER.rotation.set(0, YAW_Z + .5 * Math.sin(t * .2) * .06, 0);
  const c = BANNER.userData.cloth; if (c) c.rotation.y = .12 * Math.sin(t * 1.3) + .05 * Math.sin(t * 2.9);
}

// ================================================================== the hosts' copies (the shared module's): Chu's column and Sorrel's line on the Redwater's clock; the white water round every wader (I-1)
const TPL = await buildTemplates();
const hosts = createHosts(scene, TPL, { chu: 700, sorrel: 99 });
const wakes = createWakes(scene, { max: 240 });
const LAST = { chu: 0, sor: 0 };
function crowds(t) {
  const rw = rwOf(t), chu = RB.chuColumn(rw, { hide: id => HEAD_SET.has(id) }).concat(RB.chuTail(rw), RB.chuReserve(rw)), sor = RB.sorrelLine(rw, { hide: id => LINE_SET.has(id) });
  hosts.draw({ chuFoot: chu, sorFoot: sor }); LAST.chu = chu.length; LAST.sor = sor.length;
  wakes.update(chu.filter(e => e.y < 3.5 && e.z > -14.4 && e.z < 13.6).map(e => ({ x: e.x, z: e.z, yaw: e.yaw, phase: e.phase, speed: e.speed ?? .5 })).concat(headWakes(t)));
}

// ================================================================== the props: the game's closed book in his fist, the open book (I-2) on his palm while he reads
const BOOKG = sorin.props.book ?? null, BQ0 = BOOKG?.quaternion.clone();
function axesOf(o) {   // a held flat item's long axis (toward its far end) and its thin axis, in its own frame
  o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), box = new T.Box3();
  o.traverse(m => { if (m.isMesh && m.geometry) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); } });
  const ext = ['x', 'y', 'z'].map(k => box.max[k] - box.min[k]), ax = k => { const v = V(0, 0, 0); v[k] = Math.abs(box.max[k]) >= Math.abs(box.min[k]) ? 1 : -1; return v; };
  const order = [0, 1, 2].sort((a, b) => ext[b] - ext[a]); return { long: ax('xyz'[order[0]]), thin: ax('xyz'[order[2]]) };
}
let BAX = null;
function faceBook() {
  if (!BOOKG || !BOOKG.visible) return;
  BOOKG.quaternion.copy(BQ0); BAX ??= axesOf(BOOKG); sorin.updateMatrixWorld(true);
  const qw = BOOKG.getWorldQuaternion(new T.Quaternion()), L = BAX.long.clone().applyQuaternion(qw), N = BAX.thin.clone().applyQuaternion(qw);
  const toCam = stage.camera.position.clone().sub(BOOKG.getWorldPosition(V(0, 0, 0))); toCam.addScaledVector(L, -toCam.dot(L)); if (toCam.lengthSq() < 1e-6) return; toCam.normalize();
  let a = Math.atan2(L.dot(N.clone().cross(toCam)), N.dot(toCam)); if (a > PI / 2) a -= PI; if (a < -PI / 2) a += PI;
  BOOKG.quaternion.copy(BOOKG.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromAxisAngle(L, a).multiply(qw)));
}
// (2026-12-18, the lead's look: "the book is a small cream thing at Milo's temple"; the critics: "it stops short of the helmet"): from the snap to the cut
// the book in his fist is the I-2 book shut, gripped near its tail, its length from his fist to the mark on Milo's helmet (fit(): its head end lands on
// the helmet's surface), its cover to the lens and turned 25 degrees about its length so its cream fore-edge shows. The game's book is back at the cut.
const _m = new T.Matrix4(), _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3(), _q = new T.Quaternion(), GRIP = new T.Vector3(-.105, .015, -.14);
function fistBook(g, t) {   // (the bonk shot's own lens at t, not the stage's camera: a frame posed before its lens is set still turns the cover to it)
  sorin.updateMatrixWorld(true); milo.updateMatrixWorld(true);
  const F = handOf(sorin, 'R'), c = CAMS.bonk(t, 0), mark = HSL ? milo.head.localToWorld(HSL.clone()) : headOf(milo);
  _z.copy(mark).sub(F).normalize(); _y.copy(c.pos).sub(F); _y.addScaledVector(_z, -_y.dot(_z)).normalize(); _x.crossVectors(_y, _z);
  g.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)).premultiply(_q.setFromAxisAngle(_z, -.44));
  g.position.copy(F).sub(GRIP.clone().applyQuaternion(g.quaternion));
}
const BOOK_ON = .14;   // (the open book's spine over the fist's middle: its cover on the top of his palm-up hand (the probe: the forearm's top 0.015 under the spine); was 0.06, the hand through the pages)
function props(t) {
  const open = t > E.OPEN + 7 / FPS && t < E.JAB + 1 / FPS, shut = !open && t >= E.JAB && t < S.end;
  BOOK.visible = open || shut; if (sorin.props.book) sorin.props.book.visible = !(open || shut);
  faceBook();
  if (shut) {   // (from flat on his palm to end-on in his fist over the 5 frames after the snap, as the hand goes up into the guard)
    BOOK.userData.open(0); placeBook(BOOK, handOf(sorin, 'R').add(V(0, BOOK_ON, 0)), YAW_S, .25); const q0 = BOOK.quaternion.clone(), p0 = BOOK.position.clone();
    fistBook(BOOK, t); const k = smooth(E.JAB, E.JAB + 5 / FPS, t); BOOK.quaternion.slerpQuaternions(q0, BOOK.quaternion.clone(), k); BOOK.position.lerpVectors(p0, BOOK.position.clone(), k);
  }
  if (open) { BOOK.userData.open(smooth(E.OPENED - 4 / FPS, E.OPENED + 3 / FPS, t) * (1 - smooth(E.JAB - 3 / FPS, E.JAB, t))); placeBook(BOOK, handOf(sorin, 'R').add(V(0, BOOK_ON, 0)), YAW_S, .25); }   // (held low and nearly flat, tipped a little to his eyes)
}
// ================================================================== Chu's deck (I.2's opening, B-06): episode 1's chu place, its deck of mangrove planks over the swamp, the hall on its west half (episode 1's
// clip 10 stood Vira at (-79.9, 6, 41.85)); north is -z. Cyrus and Zoltan on its open east half facing out over the dock, a court gap between them, Zoltan half a pace
// behind at his king's right, his arms still (no fist to his chest: cineGesture has no such move, so the smile alone, the user's rule). Cyrus is turned north on the
// cut to the staff shot (the turn is on the cut: no step is seen); his left arm's straight point north (G3), the staff in the fist, its world line eased from the
// carry to north and 32 degrees up as the arm goes out (the head end up, the gem forward), staffClear keeping it a hand's breadth off the forearm; the arm back at
// rest under the march, off the picture
const DECK_Y = 6, CH = (x, y, z) => V(...K.placeAt('chu', [x, y, z])), CW = (x, z) => { const p = K.placeAt('chu', [x, DECK_Y, z]); return [p[0], p[2]]; };
const CY = [-80.4, 39.4], ZD = [-81.3, 41.0], YAW_CY = yawToward(1, .3), YAW_CYN = 0, YAW_ZD = yawToward(1, -.4);
const NORTH_AT = () => CH(-80.4, DECK_Y + 4, -160);
const idleC = live(91, A.addPose(REST, { lean: .02 }), .035), idleZD = live(92, A.addPose(REST, { lean: .03 }), .03);
const pc = G.perform(cyrus);
const STAFF_BACK = S.zoltan0 - .2, STAFF_HOLD = Math.round((STAFF_BACK - E.STAFF) * FPS) - 10 - 14;
pc.add(E.STAFF, G.point(cyrus, { side: 'L', at: NORTH_AT, hold: STAFF_HOLD, lean: .05 }));
const STAFF_DIR = V(0, .62, -1).normalize(), _sq0 = new T.Quaternion(), _sqp = new T.Quaternion(), _Y = V(0, 1, 0);
let STAFF_D0 = null;   // (the staff's rest line on the staff shot, turned north, before the point: measured once after setup)
function staffAim(t) {
  const st = cyrus.props.staff; if (!st) return 0;
  cyrus.updateMatrixWorld(true);
  const k = smooth(E.STAFF, E.STAFF + 10 / FPS, t) * (1 - smooth(STAFF_BACK - 14 / FPS, STAFF_BACK, t));
  // (from its rest line on this shot to the levelled one: from the carry's own line it swung 16 degrees back on the way up, the first probe)
  if (k > 0 && STAFF_D0) { _sq0.setFromUnitVectors(_Y, STAFF_D0.clone().lerp(STAFF_DIR, k).normalize()); st.quaternion.copy(st.parent.getWorldQuaternion(_sqp).invert().multiply(_sq0)); st.updateMatrixWorld(true); }
  const qf = cyrus.getWorldQuaternion(_sqp), out = V(-.55, 0, -.75).applyQuaternion(qf);   // (his left and forward)
  return staffClear(cyrus, { side: 'L', lean: k > 0 ? [0, 1, 0] : out.toArray() });
}
// the teal gem's glow (a declared source: the look's sources, the light at the gem on every deck frame)
const GEM = new T.PointLight(0x40e8d8, 0, 3.2, 1.6); GEM.name = 'staff gem glow'; scene.add(GEM);
const gemAt = () => { const st = cyrus.props.staff; st.updateMatrixWorld(true); return st.localToWorld(V(0, 1.7, 0)); };
function cyrusAct(t) {
  const [x, z] = CW(...CY), w = { x, z, yaw: t >= S.staff - 1e-6 ? YAW_CYN : YAW_CY, y: DECK_Y };
  act(cyrus, w, t, pc.pose(t, w, { ...idleC(t), y: DECK_Y })); staffAim(t); GEM.position.copy(gemAt());
}
function zoltanDeck(t) { const [x, z] = CW(...ZD), w = { x, z, yaw: YAW_ZD, y: DECK_Y }; act(zoltan, w, t, { ...idleZD(t), y: DECK_Y }); }
// who is shown at each place: the Redwater's own there; Cyrus on the deck; the yard's only on the flash's frames (Zoltan is on the deck and on the Redwater)
const RW_FIGS = () => [sorin, milo, ...LINE, ...HEAD, bearer, horse, BANNER];
function site(name) {
  const rw = name === 'redwater', dk = name === 'deck';
  for (const f of RW_FIGS()) f.visible = rw;
  zoltan.visible = rw || dk; cyrus.visible = dk; GEM.intensity = dk ? 2.0 : 0;
  if (name !== 'yard') yard.show(false);
}
// ================================================================== the march (CROWD S10, still under Cyrus's last line): the Redwater's own column and its tail on the south bank's approach before they
// reach the water, on the march's own clock (MARCH: 1.2 m/s, the copies' steps with it); the reserve is not drawn (it marches in other columns, out of the picture)
const rwM = t => MARCH.rw0 + MARCH.rate * (t - S.march);
function marchPose(t) { const rw = rwM(t), chu = RB.chuColumn(rw).concat(RB.chuTail(rw)); hosts.draw({ chuFoot: chu, sorFoot: [] }); LAST.chu = chu.length; LAST.sor = 0; wakes.update([]); }
function pose(name, t) {
  if (!READ) fit();
  sorinAct(t); miloAct(t); lineAct(t); headAct(t); zoltanAct(t); bearerAct(t); props(t); crowds(t);
}

// ================================================================== faces (facial-acting: the lords stern, Sorin's outrage prissy, Milo desperate; the few at the column's head grim under their boards)
const actors = { cyrus, ysorin: Y.sorin, sorin, milo, zoltan, bearer, ...Object.fromEntries(LINE.map(f => [f.name, f])), ...Object.fromEntries(HEAD.map(f => [f.name, f])) };
const sorHead = () => headOf(sorin), bookNow = () => BOOK.visible ? BOOK.position.clone() : handOf(sorin, 'R'), riverNow = () => RIVER(E.POINT), bankN = P(-4, 5.5, -30), fordNow = () => P(-4, 3, 6);
// the gasp in horror (2026-12-18, the critics: "a smirk"): surprise's own values, the lids held open past his face's resting bearing (its lids and its thin
// smile are added to every expression: a lid below 0 cancels them), the brows' inner ends up, the mouth open; no blink
// Milo's wince and his hurt after the CLONK (2026-12-18, the lead's look after the fix: the head upright by 45.0, the wince kept): face-act's pain and
// grief with their own head moves off (pain's roll, grief's bow)
const WINCE = { lidU: .52, lidL: .4, browY: -.4, browTilt: 14, mouthOpen: .4, mouthW: 2.4, smile: -.8, teeth: 1, headPitch: 0, headRoll: 0, blinks: 0 };
const SORE = { lidU: .56, lidL: .1, browY: .12, browTilt: -24, gazeY: -.6, mouthOpen: .14, mouthW: 1.8, smile: -1, tears: .8, headPitch: 0, headRoll: 0, tempo: 1.8, blinks: 1.5 };
const HORROR = { lidU: -.6, lidL: -.2, browY: 1.0, browTilt: -8, mouthOpen: .32, mouthW: 1.3, smile: -.45, headPitch: .1, stare: 1.3, body: 1 };
// the deck (B-06): Cyrus stern at rest (lords: small eyes, full brows, no glint), amused on the laugh and his first line, hungry on the north; Zoltan's cold smile
const STERN = { lidU: .3, lidL: .25, browY: -.5, browTilt: 16, smile: -.15, mouthW: 1.9, headRoll: 0 };
const AMUSED = { lidU: .3, lidL: .32, browY: .12, browTilt: -2, mouthW: 2.3, smile: .8, headPitch: .02, headRoll: 0 };
const HUNGRY = { lidU: .24, lidL: .34, browY: -.42, browTilt: 14, smile: .3, mouthW: 2.0, stare: 1.15, headRoll: 0 };
const COLD = { lidU: .34, lidL: .3, browY: -.3, browTilt: 12, browAsym: .3, smile: .42, mouthW: 2.0, headRoll: 0 };
const LN = id => LINES.find(l => l.id === id);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { cyrus: STERN, ysorin: 'resolve', sorin: 'calm', milo: 'alarm', zoltan: 'contempt', bearer: WD.GRIM, sorrel0: 'alarm', sorrel1: 'alarm', sorrel2: WD.GRIM, chu0: WD.GRIM, chu1: WD.GRIM, chu2: WD.GRIM },
  beats: [
    { who: 'cyrus', t: .05, emotion: AMUSED, amount: .95, look: () => headOf(zoltan) },
    { who: 'cyrus', t: E.LINE_CY + 4.5, emotion: 'contempt', amount: .5, look: () => headOf(zoltan) },
    { who: 'cyrus', t: E.STAFF, emotion: HUNGRY, amount: .85, look: NORTH_AT },
    { who: 'cyrus', t: S.zoltan0 + .2, emotion: STERN, amount: .7, look: NORTH_AT },
    { who: 'cyrus', t: E.LINE_ZO + 3.6, emotion: HUNGRY, amount: .45, look: () => headOf(zoltan) },
    { who: 'zoltan', t: .05, emotion: 'contempt', amount: .45, look: () => headOf(cyrus) },
    { who: 'zoltan', t: E.FLASH + .4, emotion: COLD, amount: .5, look: () => headOf(cyrus) },
    { who: 'zoltan', t: E.STAFF + .3, emotion: STERN, amount: .6, look: () => gemAt() },   // (at the staff levelled over him, not 70 degrees round to the north)
    { who: 'zoltan', t: E.LINE_ZO + 3.3, emotion: COLD, amount: .9, look: () => headOf(cyrus) },
    { who: 'ysorin', t: S.flash, emotion: 'resolve', amount: .7, look: () => Y.sorin.props.book ? Y.sorin.props.book.getWorldPosition(V(0, 0, 0)) : headOf(Y.sorin).add(V(0, 1, 0)) },
    { who: 'sorin', t: S.open + .2, emotion: 'calm', amount: .4, look: fordNow },
    { who: 'sorin', t: S.knoll + 1.5, emotion: 'calm', amount: .5, look: fordNow },
    { who: 'sorin', t: E.LINE_MILO + 1.2, emotion: 'doubt', amount: .4, look: () => headOf(milo) },
    { who: 'sorin', t: E.LINE_SO - .1, emotion: HORROR, amount: 1, blink: false, look: () => headOf(milo) },   // (the gasp is horror: wide eyes, the mouth open, no blink; 2026-12-18)
    { who: 'sorin', t: E.LINE_SO + .8, emotion: 'fury', amount: .55, look: () => headOf(milo) },                      // ("Uncivilized!", at Milo)
    { who: 'sorin', t: E.PAGE + .5, emotion: 'resolve', amount: .6, look: () => bookNow().add(V(0, .75, 0)) },   // (the eyes do the reading: the head bowed little)
    { who: 'sorin', t: E.JAB, emotion: 'fury', amount: .45, look: () => headOf(milo) },
    { who: 'sorin', t: E.CLONK + .5, emotion: 'resolve', amount: .8, look: () => headOf(milo) },
    { who: 'sorin', t: S.end + .3, emotion: 'resolve', amount: .6, look: fordNow },
    { who: 'milo', t: S.open + .2, emotion: 'alarm', amount: .4, look: fordNow },
    { who: 'milo', t: S.knoll + 2.4, emotion: 'alarm', amount: .55, look: riverNow },
    { who: 'milo', t: E.POINT + .2, emotion: 'alarm', amount: .7, look: riverNow },
    { who: 'milo', t: S.plead + .2, emotion: 'alarm', amount: .75, look: sorHead },
    { who: 'milo', t: E.LINE_SO + .3, emotion: 'doubt', amount: .6, look: sorHead },
    { who: 'milo', t: E.CLONK + 1 / FPS, emotion: WINCE, amount: 1, look: () => XZ(off(MI, 1.6, 1.4), TOP + 1.75) },
    { who: 'milo', t: E.CLONK + 1.0, emotion: SORE, amount: .5, look: sorHead },
    { who: 'zoltan', t: S.zoltan, emotion: 'contempt', amount: .75, look: bankN },
    { who: 'zoltan', t: S.zoltan + 2.0, emotion: 'fury', amount: .55, look: () => P(-4, 3.5, 2) },   // (FACE S2: the cocked brow aside, then the scowl at the ford)
    { who: 'bearer', t: S.zoltan, emotion: WD.GRIM, amount: .8, look: bankN },
    { who: 'sorrel0', t: S.line, emotion: 'alarm', amount: .4, look: fordNow }, { who: 'sorrel1', t: S.line + .4, emotion: 'fear', amount: .45, look: fordNow }, { who: 'sorrel2', t: S.line + .2, emotion: WD.GRIM, amount: .7, look: fordNow },
    { who: 'chu0', t: S.crane, emotion: WD.GRIM, amount: .65, look: bankN }, { who: 'chu1', t: S.crane, emotion: WD.GRIM, amount: .6, look: bankN }, { who: 'chu2', t: S.crane, emotion: WD.GRIM, amount: .65, look: bankN },
    { who: 'chu1', t: E.PEEK, emotion: 'notice', amount: .5, look: bankN }, { who: 'chu1', t: S.zoltan + .3, emotion: WD.GRIM, amount: .6, look: bankN },
  ],
  lines: [{ ...LN('ep4-cy-laugh'), emotion: AMUSED, amount: 1, after: AMUSED }, { ...LN('ep4-cy-north'), emotion: AMUSED, amount: .6, after: HUNGRY }, { ...LN('ep4-zo-north2'), emotion: STERN, amount: .7, after: COLD },
    { ...LN('ep4-milo1'), emotion: 'alarm', amount: .85, after: 'alarm' }, { ...LN('ep4-so1'), emotion: HORROR, amount: 1, after: 'resolve' }] });   // (no shout: its teeth bar; the gasp opens his line)
const ROLL_MAX = 3 * PI / 180, _hr = new T.Vector3(), _hq = new T.Quaternion();
const eyeRoll = h => { _hr.set(1, 0, 0).applyQuaternion(h.getWorldQuaternion(_hq)); return Math.asin(Math.max(-1, Math.min(1, _hr.y))); };
function holdRoll(h) { for (let i = 0; i < 3; i++) { const r = eyeRoll(h), over = r - Math.max(-ROLL_MAX, Math.min(ROLL_MAX, r)); if (Math.abs(over) < .003) return; const z0 = h.rotation.z; h.rotation.z = z0 - over; if (Math.abs(eyeRoll(h)) > Math.abs(r)) h.rotation.z = z0 + over; } }
const NAMES = Object.keys(actors);
// Milo's head upright again after the knock (2026-12-18, the lead's look after the fix: "his head stays rolled to 46.5"; upright by 45.0, the wince kept):
// from the flinch's peak (8 frames after the CLONK) to 16 frames after it, his head's up axis brought within 4 degrees of the world's, its facing kept
const UP_MAX = 4 * PI / 180, _hu = new T.Vector3(), _hw = new T.Quaternion(), _hc = new T.Quaternion(), _hp = new T.Quaternion(), _q1 = new T.Quaternion(), _wy = new T.Vector3(0, 1, 0);
function holdUpright(h, w) {
  h.updateMatrixWorld(true); h.getWorldQuaternion(_hw); _hu.set(0, 1, 0).applyQuaternion(_hw);
  const ang = Math.acos(clamp(_hu.y, -1, 1)); if (ang <= UP_MAX || w <= 0) return;
  _hc.setFromUnitVectors(_hu, _wy).slerp(_q1.identity(), 1 - w * (ang - UP_MAX) / ang);
  h.parent.getWorldQuaternion(_hp); h.quaternion.copy(_hp.invert().multiply(_hc.multiply(_hw))); h.updateMatrixWorld(true);
}
function applyFaces(t) { for (const n of NAMES) actors[n].updateMatrixWorld(true); face.apply(t, NAMES, { headShare: .22 }); for (const n of NAMES) if (actors[n].head) holdRoll(actors[n].head);
  const wU = smooth(E.CLONK + 8 / FPS, E.CLONK + 16 / FPS, t); if (wU > 0 && milo.head) holdUpright(milo.head, wU); }

// ================================================================== the scene
const directors = { deck: t => { site('deck'); cyrusAct(t); zoltanDeck(t); applyFaces(t); }, yard: t => { site('yard'); yard.pose(t, S.flash); applyFaces(t); },
  march: t => { site('march'); marchPose(t); }, redwater: t => { site('redwater'); pose('x', t); applyFaces(t); } };

// ================================================================== the lenses (camera-shots' and crowd-shots' calls: a move on every frame, the few sharp, the big views stopped down)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const deep = cam => (t, k) => { const c = cam(t, k); return Camera.deepLens(c, c.pos.distanceTo(c.look), 11); };
const XZ = (p, y) => P(p[0], y, p[1]);
const MID = [(SO[0] + MI[0]) / 2, (SO[1] + MI[1]) / 2];
const HX = HEAD_SLOTS[1].right + RB.COLUMN.x;                                      // (the middle of the three at the head: the column's road runs north, so a slot's `right` is its x)
const LENSES = [];
const v3 = p => (p.isVector3 ? p.clone() : V(...p));
// a lens found on the posed figures, once (frameFor reads the pose they are in at t0); the figures are posed back to the frame's own time after it
function posedLens(t0, t, make) { if (!READ) fit(); directors.redwater(t0); scene.updateMatrixWorld(true); const L = make(); directors.redwater(t); return L; }
const frameLog = (name, fr) => console.info('clip03 lens', name, JSON.stringify({ pos: v3(fr.pos).toArray().map(v => +v.toFixed(2)), fov: +fr.fov.toFixed(1), fit: fr.fit }));
let MILO_CAM = null, ZOLTAN_CAM = null, PEEK_DIR = null, ZOLTAN0_CAM = null;
function deckLens(t0, t, make) { directors.deck(t0); scene.updateMatrixWorld(true); const L = make(); directors.deck(t); return L; }
// G3 (2026-12-18, the critics: "Milo is in profile on his line"): frameFor from his front left, the eyes and the speaking mouth seen, the straight arm
// going out across the picture toward the river and Chu; Sorin at the edge nearer the lens
function miloCam(t) {
  return posedLens(E.POINT + .7, t, () => { const fr = frameFor(milo, { size: 1.0, side: -40, height: 'chest', fov: 38, headroom: .12, x: .3, weapon: .4 });   // (Sorin just out at the right) frameLog('milo', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .03, S.milo), [milo, sorin]); });
}
// FACE S2 on the far bank (2026-12-18, the critics: "his face too small, the banner's top cut"): frameFor from his right front, from the rider whole with the
// banner's top inside to his face and chest, a push in over the shot: the cocked brow aside, then the scowl at the ford
function zoltanCam(t) {
  return posedLens(S.zoltan + 1.0, t, () => {
    const bb = new T.Box3().setFromObject(BANNER), top = V((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2);
    const wide = frameFor(zoltan, { size: .7, side: 35, height: 'chest', fov: 30, headroom: .08, also: [top, horse.getWorldPosition(V(0, 0, 0))] }), near = frameFor(zoltan, { size: 1.45, side: 28, height: 'eye', fov: 30, headroom: .14 });
    frameLog('zoltan wide', wide); frameLog('zoltan near', near);
    const k = (fr, at) => ({ t: at, pos: v3(fr.pos), look: v3(fr.look), fov: fr.fov });
    return few(Camera.flight([k(wide, S.zoltan), k(wide, S.zoltan + .3), k(near, S.zoltan + 1.8), k(near, S.zoltan + 3.0)]), [zoltan, bearer], { behind: 2 });
  });
}
const CAMS = {
  // the deck (B-06). CAM: a wide with a move on the hold: the stilt fortress over the swamp from the south east, the two small on the deck, the lens drifting
  deck: deep(Camera.flight([{ t: 0, pos: CH(-62, 30, 58), look: CH(-81, 7, 40), fov: 30 }, { t: S.cyrus, pos: CH(-64.5, 28.5, 60.5), look: CH(-81.5, 7, 40), fov: 29 }])),   // (high over the mangroves' crowns: from 15 m they filled the picture)
  // FACE S6: ruler and marshal from in front, a court gap between them, a slow push
  cyrus: few(fixed(CH(-76.6, DECK_Y + 1.55, 40.9), CH(-80.9, DECK_Y + 1.6, 40.1), 34, .03, S.cyrus), [cyrus, zoltan]),
  // CAM S12: clip 2's hero lens at clip 2's time (clip03/flash.js)
  flash: few((t, k) => yard.lens(t, S.flash, k), [Y.sorin]),
  // FACE S6: back on Cyrus, nearer, Zoltan at the edge
  cyrus2: few(fixed(CH(-77.1, DECK_Y + 1.5, 40.0), CH(-80.6, DECK_Y + 1.75, 39.75), 30, .03, S.cyrus2), [cyrus, zoltan]),   // (the crown inside, Zoltan beyond him at the left)
  // ARM G3, the low hero lens: from his right front, below his chin, the staff levelled north across the picture's top, the gem against the sky
  staff: few(fixed(CH(-77.9, DECK_Y + .5, 37.6), CH(-80.9, DECK_Y + 1.95, 38.1), 54, .03, S.staff), [cyrus]),   // (wide enough for the gem at the staff's head on the hold)
  // CROWD S10: a long lens from the south bank's east side, down the column's length as it comes on, its rows stacked, a slow pan with its head
  // (the lead's look, 2026-12-19: the nearest copies stood big and sharp, their painted faces read: the lens 25 m further back down its own line and 1.5 m up,
  // a longer lens, and the focus on the column's middle at f/5.6, so the nearest heads are small and soft; the column's length and its stepping legs kept)
  march: (() => { const fl = Camera.flight([{ t: S.march, pos: at(12.4, 6.8, .7), look: at(-3.4, 4.9, 66), fov: 10 }, { t: S.zoltan0, pos: at(12.0, 6.8, -.1), look: at(-3.5, 4.9, 63), fov: 10.3 }]); return (t, k) => { const c = fl(t, k); return Camera.deepLens(c, 110, 1.6); }; })(),   // (round B-06 fix: the lens 24 m further back and longer, the nearest heads 70 px; focused 110 m down the column at f/1.6, so the nearest men (44 m) are soft by about 10 px and their painted faces do not read)   // (from before the column's head and to its right, low, down its length: the rows stacked, the legs stepping)
  // FACE S6: Zoltan from his right front, Cyrus beyond him soft
  zoltan0: (t, k) => { ZOLTAN0_CAM ??= deckLens(S.zoltan0 + 1.0, t, () => { const fr = frameFor(zoltan, { size: 1.0, side: 30, height: 'chest', fov: 32, headroom: .14, x: .28 }); frameLog('zoltan0', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .03, S.zoltan0), [zoltan, cyrus]); }); return ZOLTAN0_CAM(t, k); },   // (frameFor on his posed figure, from his right front)
  // CROWD S10 (2026-12-18, the lead's look: "Chu must look huge"; the critics: "near-locked"): Chu's host from low on the north bank, a long lens: the column
  // wading, the host waiting either side of the ford packed wide across the picture; a truck east of 8 m and up 1.5 over the 5 s, the lens closing from
  // 12 to 10.6 degrees: the column slides across the far host (T S01's `plan` turns as it goes)
  open: deep(Camera.flight([{ t: S.open, pos: at(-8, 15, -62), look: at(-5, 4, 36), fov: 12 }, { t: S.open + 3.6, pos: at(0, 16.5, -60.5), look: at(-2, 4, 36), fov: 10.6 }])),
  // CAM S2 as the alliance-rush test's rollCall: along Sorrel's front rank at the shins, the lens going east past the men, the three in its middle sharp as
  // it passes them (2026-12-18, the critics: feet and heads inside the frame)
  line: few(t => { const x = -15 + 4.6 * (t - S.line); return { pos: P(x, BANK + .75, -86.4), look: P(x + 3.0, BANK + 1.05, -90.2), fov: 40 }; }, LINE),
  // FACE S6: the two on the knoll, from in front and below the chins (the twoShot's height), a slow push; the cap and the crest inside
  knoll: few(fixed(XZ(off(MID, .1, 4.4), TOP + 1.1), XZ(MID, TOP + 1.6), 36, .05, S.knoll), [sorin, milo]),
  // CROWD S10-S11: high over the column in the river, then down into the three at its head, the lens backing before them as they wade (craneInto,
  // fewSharp: only the three sharp, their rank 1.6 m behind them soft)
  crane: few(Camera.craneInto(
    Camera.flight([{ t: S.crane, pos: at(-34, 21, 20), look: at(-4, 2.5, 8), fov: 42 }, { t: S.crane + 5.2, pos: at(-28, 16, 12), look: at(-4, 2.5, 4), fov: 40 }]),
    t => { const hz = RB.headZ(rwOf(t)) - WD.HEAD_GAP; return { pos: P(HX + 1.1, SURFACE + 1.2, hz - 4.6), look: P(HX - .1, SURFACE + .9, hz + 1.2), fov: 36 }; },
    { from: S.crane + .8, to: S.crane + 4.2 }), HEAD, { behind: 1.3 }),
  // ARCH S4 `peek`: the middle man close, from in front, low over the water: the board's rim across his brow, then his eyes come up over it
  peek: few((t, k) => { PEEK_DIR ??= posedLens(S.peek + .5, t, () => { const b = HEAD[1].props.shield ?? HEAD[1].props.board, h = headOf(HEAD[1]); const c = b ? new T.Box3().setFromObject(b).getCenter(V(0, 0, 0)) : h.clone().add(V(0, 0, -1)); const d = c.sub(h).setY(0); return d.lengthSq() > 1e-4 ? d.normalize() : V(0, 0, -1); });
    const h = headOf(HEAD[1]); return { pos: h.clone().addScaledVector(PEEK_DIR, 2.0 + .04 * (t - S.peek)).add(V(0, .06, 0)), look: h.clone().add(V(0, .02, 0)), fov: 28 }; }, [HEAD[1]], { behind: 1.3 }),   // (from the way his board faces: the board between the lens and his face, its rim across his brow)
  zoltan: (t, k) => { ZOLTAN_CAM ??= zoltanCam(t); return ZOLTAN_CAM(t, k); },
  milo: (t, k) => { MILO_CAM ??= miloCam(t); return MILO_CAM(t, k); },
  // what he tells (2026-12-18, the lead's look): the waders close, from low over the water before the column's head, the lens backing as they come
  river: few(t => { const hz = RB.headZ(rwOf(t)) - WD.HEAD_GAP; return { pos: P(HX + 2.0, SURFACE + 1.1, Math.max(hz - 8.6, -13.6)), look: P(HX - .5, SURFACE + .7, hz + 6), fov: 27 }; }, HEAD, { behind: 1.3 }),   // (the lens stops over the water short of the north shelf)
  // the plea: the two, closer, from in front (the cap and the crest inside)
  plead: few(fixed(XZ(off(MID, .5, 3.4), TOP + 1.25), XZ(MID, TOP + 1.6), 34, .05, S.plead), [milo, sorin]),
  // the gasp and the book flipped open (I-2): the two whole, from in front a little to his side
  gasp: few(fixed(XZ(off(MID, -.4, 3.6), TOP + 1.35), XZ(off(MID, -.15, 0), TOP + 1.62), 36, .04, S.gasp), [sorin, milo]),
  // G4 (2026-12-18, the lead's look after the fix: "43 and 42 upside down", the method changed): his own view, the lens before his face over the open
  // book on his palm, looking down at it along its length (its head away from him): the pages the right way up, 42 on the left and 43 on the right,
  // his finger coming in from the bottom left and stopped short over page 42 (povLens); a slow push in; the book and the finger sharp
  page: few(t => { const o = povLens(t), k = (t - S.page) / 2.5; return { pos: o.pos.clone().addScaledVector(o.f, .02 * k), look: o.look.clone(), fov: o.fov, roll: o.roll }; }, [() => BOOK.position.clone(), () => handOf(sorin, 'L')], { behind: .3 }),
  // his face as he reads the rule out, the head bent to the page: the two whole from in front, nearer than the gasp
  read: few(fixed(XZ(off(MID, -.35, 3.0), TOP + 1.45), XZ(off(MID, -.2, 0), TOP + 1.7), 36, .03, S.read), [sorin, milo]),   // (from below his eyes: from above, his flat cap's top reads as a deep bow)
  // HERO G14: the two heads close, from in front a little to his side: the book shut, the jab, its head end on Milo's helmet on the CLONK, his head
  // knocked away, his wince; impactCam on the CLONK (B-48: a comic bonk, light)
  bonk: impactCam(few(fixed(XZ(off(MID, -.25, 3.3), TOP + 1.5), XZ(off(MID, 0, .1), TOP + 1.72), 33, .03, S.bonk), [sorin, milo]),
    [{ t: E.CLONK, weight: 1, at: XZ(off(MI, -.2, 0), TOP + 1.9).toArray(), dir: [RT[0], 0, RT[1]], felt: true }]),
  // the end (2026-12-18, the lead's look after the fix, the method changed: "a long lens, not a high wide"): low behind the west half of Sorrel's back
  // ranks, 8.5 degrees, due south across the river at Chu's far bank: the backs of his men three ranks deep along the picture's foot (their helmets to a
  // third of its height), Chu's west host packed across its middle with the column wading in at its left, the field and the river between pressed thin; a
  // push in of 1.2 m with a crane down of 0.2; focused between the near ranks and the far bank at f/16 (34 m), the haze from beyond the far host (SUBJ). Placed
  // where the game's land behind the line lies flat (x -22; behind its middle the land rises 2-3 m and a hill stands at z -112..-120), the line's west end
  // at the picture's right edge and the game's bush behind the back ranks (x -18.4 to -12, z -97 to -93) out past its left edge: the picture is the 5.4 m
  // between them at the line (clip03/probe.mjs's land grid and its frames, 2026-12-18)
  end: t => { const k = smooth(S.end, S.end + 2.3, t), c = { pos: P(-21.6, 7.3 - .2 * k, -111.6 + 1.2 * k), look: P(-21.6, 3.68 + .1 * k, 25), fov: 8.6 - .2 * k }; return Camera.deepLens(c, 34, 16); },
};
// the reader's lens (G4, his own view): found once, at the moment his finger is over the page, on the posed figures. The book is held 0.18 m before
// his face and under his chin, his head bowed to it, so the lens is at his eyes, a little before his face (in his head's own frame: on its middle line, at
// eye height, 0.14-0.22 m before the face's plane), looking down at the book's middle, and turned about its axis (the lens's roll) so the pages' head is
// the picture's top: 42 on the left, 43 on the right, his left arm in from the bottom left. Its fov keeps the book's 0.3 m length and some room inside the
// picture's height. The first that stands clear of his head (its own box and 5 cm more) and of every part of him (inside none of them, nothing of him
// within 0.14 m before it across the picture; the lens's near plane is 0.08 in this shot). The figures are posed back to the frame's own time after it.
let POV = null;
function localBox(o) {
  o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), box = new T.Box3();
  o.traverse(m => { if (m.isMesh && m.geometry) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld))); } });
  return box;
}
function povLens(t) {
  if (POV) return POV;
  if (!READ) fit();
  const t0 = E.PAGE + .9; directors.redwater(t0); scene.updateMatrixWorld(true);
  const q = BOOK.quaternion, toMe = V(0, 0, 1).applyQuaternion(q), c = BOOK.position.clone(), H = sorin.head;
  const hs = H.getWorldScale(V(0, 0, 0)).x, hbox = localBox(H), hb = hbox.clone().expandByScalar(.05 / hs), him = [], rc = new T.Raycaster();
  sorin.traverse(m => { if (m.isMesh && m.visible) { m.geometry.computeBoundingBox(); him.push(m); } });
  const inside = p => him.some(m => { const s = m.getWorldScale(V(0, 0, 0)).x || 1; return m.geometry.boundingBox.clone().expandByScalar(.03 / s).containsPoint(m.worldToLocal(p.clone())); });
  const bl = H.worldToLocal(c.clone()), sz = bl.z < 0 ? -1 : 1, faceZ = sz < 0 ? hbox.min.z : hbox.max.z;
  let best = null, n = 0; const why = { plumb: 0, head: 0, inside: 0, near: 0 };
  for (const dz of [.14, .18, .22]) {
    for (const y of [.3, .24, .36, .18]) {
      n++;
      const pos = H.localToWorld(V(bl.x * .25, y, faceZ + sz * dz / hs)), f = c.clone().sub(pos).normalize(), L = pos.distanceTo(c);
      if (Math.abs(f.y) > .995) { why.plumb++; continue; }
      if (hb.containsPoint(H.worldToLocal(pos.clone()))) { why.head++; continue; }
      if (inside(pos)) { why.inside++; continue; }
      const fov = Math.min(60, 2 * Math.atan(.21 / L) * 180 / PI), th = Math.tan(fov * PI / 360), r = new T.Vector3().crossVectors(f, V(0, 1, 0)).normalize(), u = new T.Vector3().crossVectors(r, f);
      let near = 0;
      for (const [x, yy] of [[0, 0], [-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8], [0, -.9], [-.9, 0], [.9, 0], [0, .9]]) {
        const d = f.clone().addScaledVector(r, x * th * 16 / 9).addScaledVector(u, yy * th).normalize(); rc.set(pos, d); rc.near = 0; rc.far = .14;
        if (rc.intersectObjects(him, false).length) near++;
      }
      if (near) { why.near++; continue; }
      // the roll: the lens is set by lookAt with the world's up (right r, up u), then turned about its axis by roll (cineShots: rotateZ), the new up
      // being u cos(roll) - r sin(roll): the pages' head (away from him) brought to the picture's top
      const top = toMe.clone().negate(); top.addScaledVector(f, -top.dot(f)).normalize();
      best = { pos, look: c.clone(), f, L: +L.toFixed(2), dz, y, fov: +fov.toFixed(1), roll: Math.atan2(-top.dot(r), top.dot(u)) }; break;
    }
    if (best) break;
  }
  POV = best ?? { pos: H.localToWorld(V(0, .3, faceZ + sz * .3 / hs)), look: c.clone(), L: 0, fov: 50, roll: 0 };
  POV.f ??= POV.look.clone().sub(POV.pos).normalize();
  const r3 = v => v.toArray().map(x => +x.toFixed(3));
  console.info('clip03 pov', JSON.stringify({ found: !!best, L: POV.L, dz: POV.dz, y: POV.y, fov: POV.fov, roll: +(POV.roll * 180 / PI).toFixed(1), pos: r3(POV.pos), fromVertical: +(Math.acos(Math.abs(POV.f.y)) * 180 / PI).toFixed(1), bookFromHead: r3(bl), tried: n, why }));
  directors.redwater(t);
  return POV;
}
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { const NEAR = shot.name === 'page' ? .08 : .2; if (stage.camera.near !== NEAR) { stage.camera.near = NEAR; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural, overcast (N2) on the grey winter table (redwater/field.js LIGHT), each shot naming its subject
const SUBJ = { deck: [cyrus, zoltan], cyrus: [cyrus, zoltan], flash: [Y.sorin], cyrus2: [cyrus], staff: [cyrus], march: at(-3.7, 5.0, 60), zoltan0: [zoltan], open: HEAD, line: LINE, knoll: [sorin, milo], crane: HEAD, peek: [HEAD[1]], zoltan: [zoltan, bearer], milo: [milo], river: [milo], plead: [milo, sorin], gasp: [sorin], page: [sorin], read: [sorin], bonk: [sorin, milo], end: at(-4, BANK + 1.6, 27) };   // (end: the haze begins beyond Chu's far host, so the far bank reads)
const CLOSE = ['peek', 'gasp', 'page', 'read', 'milo', 'cyrus2', 'zoltan0'];
// the gem's place for the deck's looks (the staff at its height on the hold), found once on the posed figures
STAFF_D0 = (() => { directors.deck(S.staff + 1 / FPS); scene.updateMatrixWorld(true); return _Y.clone().applyQuaternion(cyrus.props.staff.getWorldQuaternion(new T.Quaternion())); })();
const GEM_AT = (() => { directors.deck(E.STAFF + .8); scene.updateMatrixWorld(true); const p = gemAt().toArray(); directors.deck(0); return p; })();
const GEM_SRC = [{ at: GEM_AT, kind: 'lamp', color: '#40e8d8', intensity: 2.0 }];
const rig = createLookRig(stage, { default: 'natural' });
const lookOf = sh => sh.scene === 'yard' ? { name: 'natural', time: 'day', sun: YARD_LIGHT[0].sun, subject: SUBJ[sh.name], sources: [], close: false, exposure: .96 }   // (clip 2's look on its yard)
  : { name: 'natural', time: 'overcast', subject: SUBJ[sh.name], close: CLOSE.includes(sh.name), ...(sh.scene === 'deck' ? { sources: GEM_SRC } : {}) };
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: lookOf(sh) })));

// ---- the captions on first sight (rule 16: the place and the year, Sorin, Milo, Zoltan; English and Chinese)
// (B-06: the deck's three first, one at a time, each 2.5 s or more; Sorin's and Zoltan's on the Redwater taken off: both are named before it)
const CAPTIONS = [[.05, 2.58, 'Chu, the stilt fortress  ·  638 BC', '楚国，郢都  ·  公元前六三八年'], [S.cyrus + .05, S.flash - .02, 'King Cyrus of Chu', '楚成王'],
  [S.zoltan0 + .1, S.zoltan0 + 2.7, 'Zoltan  ·  Marshal of Chu', '子玉（成得臣）  ·  楚国令尹'],
  [S.open + .2, S.open + 3.3, 'The Redwater  ·  638 BC', '泓水之畔  ·  公元前六三八年'], [S.knoll + .2, S.knoll + 2.8, 'Milo  ·  Sorrel\u2019s commander', '子鱼  ·  宋国司马']];
function overlay(ink, t) {
  const SER = px => `${px}px Georgia, "Times New Roman", serif`, CJK = px => `${px}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  for (const [a, b, en, zh] of CAPTIONS) if (t > a && t < b) {
    const k = clamp(Math.min((t - a) / .5, (b - t) / .5)); ink.save(); ink.globalAlpha = k; ink.textAlign = 'left'; ink.fillStyle = '#f3dcae'; ink.shadowColor = 'rgba(0,0,0,.7)'; ink.shadowBlur = 6;
    ink.font = SER(26); ink.fillText(en, 56, 90); ink.font = CJK(24); ink.fillText(zh, 56, 124);   // (top left, as clip 2: never on the subtitle rows; the lead, 2026-12-19) ink.restore();
  }
}

yard.show(true); compactCast(cast, { skipHidden: true }); yard.show(false);
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 403, ...MIX, ...opts });
await director.mount({ shots: litShots, light: scene => field.light(scene), directors, soundtrack, wavBase64, overlay, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { pose, applyFaces, handOf, headOf, bonkGap, fit: () => FIT, fitNow: () => { if (!READ) fit(); }, marks: () => ({ read: READ, hit: HIT, so: SO, mi: MI, zo: ZO, be: BE, head: HEAD_SLOTS.map(s => s.id), line: LINE_IDS }), counts: () => ({ ...LAST }),
    stage, field, sorin, milo, zoltan, horse, bearer, LINE, HEAD, BOOK, BOOKG, BANNER, ps, pm, LENSES, RB, T, cyrus, Y, yard, pc, staffAim, gemAt, site } });
