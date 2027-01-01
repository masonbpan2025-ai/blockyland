import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { createBake } from '../../../cineBake.js';
import { createLookRig } from '../../../cineLook.js';
import { faceScript } from '../../../cineFaceAct.js';
import { route } from '../../../cineGait.js';
import { frameFor, impactCam, framedShot, flashMontage, shotKind, pushIn } from '../../../cineCamera.js';
import * as A from '../../../cineActing.js';
import * as R from '../../../cineRide.js';
import * as CS from '../../../cineCrowdShots.js';
import * as SW from '../../../cineSwordFight.js';
import * as EC from '../../episode-2/cast.js';
import { placeAt2, landPlan2 } from '../../episode-2/sets.js';
import { groundY as testGround, charge, GALLOP } from '../../../skillTests/allianceRushPlan.js';
import * as K from './common.js';
import { keepFaceSteps } from './faceSteps.js';
import { mixClip } from './sound.js';
import { makeVariant as MKV } from './variants.js';
import { flashPockets, raiseLongspoon } from '../pockets.js';
import { createAllyWorld } from './reedBattle/allyWorld.js';
import { makeField, LIGHT_MORNING } from './reedBattle/field.js';
import { dressHaldor } from './reedBattle/kit.js';
import { REED_HAZE } from './reedBattle/haze.js';
import * as HZ from './reedBattle/haze.js';   // (G's REED_HAZE_HIGH for the high wides, when it is there)   // (G's one haze for the battle, the lead 2026-12-19: the land takes it too)
import { emptyHands } from './yanBattle/kit.js';
import { makeLeftWing, leftMarks, along, slot, FILE, RUN_LEN, DIR, RT, RYAW, CYAW, LANES } from './reedHammer/leftWing.js';
import { makeBearers, poseBearers, RX, BZ, BAN } from './reedHammer/bearers.js';
import { CUT, E, END, FPS, FRAMES, LINES, S, SB } from './clip18/timeline.js';
import { MIX, makeSound } from './clip18/sound.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
// B-18 round 2 (the lead: "fear on the faces" did not read at a crowd man's size): FACIAL_ACTING's fear at full strength for the crowd's two afraid faces in this clip only (the crowd's
// `fear` is claudeFace's `dread`, its `shock` is `shock`; set before the world's armies draw their faces): eyes wide, brows up and in, mouth open; `shock` the more open of the two
Object.assign(EXPRESSIONS.dread, { browTilt: -1.9, browY: -2.2, eyeOpen: 1.35, mouthOpen: 1.0, round: .15, teeth: 1, smile: -.85 });   // (the brows' inner ends high, eyes wide, a wide open grimace)
Object.assign(EXPRESSIONS.shock, { browY: -2.6, browTilt: -.9, eyeOpen: 1.35, mouthOpen: 1.0, round: .9, teeth: 0, smile: -.4 });   // (brows high, eyes wide, an open O)
export { END, E, FPS, FRAMES, LINES, S, MIX };
export const SHOTS = CUT;

// Clip 18 (III.4 The Hammer of the Five Realms, second half; the full order, 2026-12-19; round 02's fixes 2026-12-20). On the battle's one field (reedBattle/field.js), at the battle's own
// seconds (timeline.js SB):
//   - the left flank: Corin's order is the body-acting test's S2 (bodyActingMoves.js Act II: the swing up, the cock, into both hands, levelled on a straight arm; its lens at his knees, found
//     for the cocked sword by frameFor; round 02: each held pose's blade solved off his face for THIS lens, every tip inside it), and Luvale's wall answers it board by board, never together
//     (the test's staggered answer); a 9-frame flash of the wall locking at Longspoon (episode 2 clip 13's `clack`: the brace, then the lock); the wall at the run, boards before the chest
//     edge to edge (cineActing.runStyle 'shield'), behind Corin and Lucian on the magic-vfx test's S16 `march` lens (runLens); the hosts closing on its S15 `thin` big view (CROWD_SHOTS S4's
//     turningWide, cut before they touch); the crash on the ground, the alliance-rush test's `meet` lens at knee height with impactCam: each file stops short of the man of Chu in its
//     lane, the men it reaches are thrown back, two go down, the men beside them answer each his own way (cineArmyBattle's startle);
//   - the right flank: the alliance-rush test's own rear (30.62) on the horse-riding test's S5 `rear` lens; its Act VI `end`; the five banners as CAMERA_SHOTS S12's flash montage (flashMontage,
//     frameFor at four sizes, tilts, a push-in, the pole thrust up two frames before each cut); `end2` found by frameFor with the four runners and the dragon in it; the wedge
//     (HORSE_RIDING S9's R.wedge and R.troopKeys; it stands until "CHARGE!", then pushes off with clods) on CAMERA_SHOTS S4's low hero (framedShot, HERO_KEYS), the magic-vfx test's
//     S17 `horse` (its own HORSE_CAM numbers), S18 `above` and S19 `atlens`.
// The group-frame rule (clips 13-17): everything is made and posed with the group at the origin (place(false)) and drawn moved (place(true)); every lens through camW (the flash's is the world's).
const F = await makeField({ also: st => raiseLongspoon(st) });
const { stage, scene, mg, stage2, OX, OZ, LIFT } = F;
if (stage.landPlan) stage.landPlan.places.push(...landPlan2(['longspoon']).places);
const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), OFF = V(OX, LIFT, OZ), FR = 1 / FPS, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, sm = (a, b, x) => ease((x - a) / (b - a));
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const wrapA = a => atan2(sin(a), cos(a));
const place = on => { if (on) mg.position.copy(OFF); else mg.position.set(0, 0, 0); mg.updateMatrixWorld(true); };
const toW = p => p.clone().add(OFF);
const camW = c => { const o = { ...c, pos: toW(c.pos), look: toW(c.look) }; if (c.lens?.focus?.isVector3) o.lens = { ...c.lens, focus: toW(c.lens.focus) }; return o; };
const cam = (pos, look, fov = 40, roll = 0) => ({ pos: V(...pos), look: V(...look), fov, roll: roll * D2R });
const headOf = (f, up = .32) => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, up, 0)); };
const few = (c, figs, behind = 8, soft = .9) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft, share: .18, min: .22 });
const gT = (x, z) => F.groundY(x, z) - LIFT;                          // the ground under the group's frame
const yawTo = (dx, dz) => atan2(-dx, -dz);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride: _s, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .03, spine: .03, headPitch: .03 });
const live = (seed, base = REST, energy = .03) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const liveB = (seed, base, energy = .15) => { const i = A.idle(seed, { base, energy, kinds: ['glance'], carry: { L: 'board' } }); return t => upper(i(t)); };
const ARMK = ['armR', 'elbowR', 'wristR'], armsOf = p => Object.fromEntries(ARMK.filter(n => p[n] !== undefined).map(n => [n, p[n]]));

// ================================================================== the people the clip adds
const mk = (id, name) => K.makeFigure(id, { name });
const all = ps => Promise.all(ps);
const STRIP = ['sword', 'weapon', 'shield', 'axe', 'trident', 'dagger', 'spear', 'bow', 'staff', 'stick', 'mace', 'crossbow'];
const strip = (f, keep = []) => { for (const k of STRIP) if (!keep.includes(k) && f.props?.[k]) { f.props[k].removeFromParent(); f.props[k] = null; } };
// Corin, Lucian and the wall (reedHammer/leftWing.js, as clip 17 walks them in); the banner bearers of clip 13, its ids and cloths (reedHammer/bearers.js, as clip 17 stands them)
const LW = await makeLeftWing({ mk, MKV, strip }), { corin, lucian, wall } = LW;
const BR = await makeBearers({ mk, MKV, emptyHands, strip }), { bearers, flags } = BR;
// the wedge's own riders: two more of Qi's horse in its golden barding, four of Westmarch on their own horses (reins in both hands: their weapons put away)
const riders = await all([MKV('qiCavalry', 1, 'qi4'), MKV('qiCavalry', 2, 'qi5'), ...[0, 1, 2, 3].map(k => MKV('westmarchGuard', k, 'wm' + k))]);
for (const f of riders) { emptyHands(f); strip(f); }
const horses = [EC.warhorse({ name: 'horse qi4', coat: 'gray' }), EC.warhorse({ name: 'horse qi5', coat: 'chestnut' }),
  ...['chestnut', 'brown', 'white', 'chestnut'].map((coat, k) => R.createRideHorse({ name: 'horse wm' + k, coat, size: 1.68 }))];
// Corin's sword: in his right fist, its point marked (the test's TIPS)
const SWD = LW.sword;
const tipOf = w => { let top = .9; if (w) { w.updateMatrixWorld(true); const inv = w.matrixWorld.clone().invert(); w.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); top = max(top, o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)).max.y); } }); }
  const tip = new T.Object3D(); tip.position.y = top; w?.add(tip); return tip; };
const TIP = tipOf(SWD);
console.log('clip18 corin sword', !!SWD, SWD?.parent?.name, 'tip', TIP.position.y.toFixed(2));

const MINE = [corin, lucian, ...wall, ...bearers, ...riders];

// ================================================================== the test's world, on the field
const story = { id: 'broken-blocks-3-clip18', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The First Hegemon · The Hammer of the Five Realms', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: S.end2 + .5, duration: END, fps: FPS, lines: LINES, labels: [] };
let D = null, NOW = 0;
const was = stage.groundAt; stage.groundAt = x => testGround(x); place(false);
const W = await createAllyWorld({ stage: stage2, group: mg, root: scene, only: ['dragonGround', 'end'], dress: dressHaldor, quiet: true,
  makeDirector: async cast => { D = await createDirector({ story, stage, cast: [...cast, ...MINE], audioDir: K.AUDIO_DIR }); return D; } });
stage.groundAt = was; place(true);
for (const a of [...W.cast, ...W.beasts, W.dragon, ...MINE, ...horses]) if (a && !/^pair /.test(a.parent?.name ?? '')) mg.add(a);   // (round 02, Gemini S-01: a duel's two stay in their pair's group, as clips 15, 16, 19 keep them: allyWorld subtracts pairAt)
for (const h of horses) h.visible = false;
const { P, H, GY, B } = W, WW = W.W;
// (round 02, Gemini S-06) the golden barding's hem lifted at the rump: on the rear the hind thigh came out through the plate's hem (the plate's two back corners under the belly raised,
// in the horse's own frame; the plate a caparison cut higher behind)
{ const seen = new Set(); for (const h of [H.HALDOR, H.QC1, H.QC2, H.QC3, horses[0], horses[1]]) { if (!h) continue; h.updateMatrixWorld(true); const inv = h.matrixWorld.clone().invert();
  h.traverse(o => { const g = o.geometry; if (!o.isMesh || o.userData.surface?.name !== 'barding body' || seen.has(g)) return; seen.add(g);
    const M = inv.clone().multiply(o.matrixWorld), Mi = M.clone().invert(), pa = g.attributes.position, pts = [];
    for (let i = 0; i < pa.count; i++) pts.push(V(pa.getX(i), pa.getY(i), pa.getZ(i)).applyMatrix4(M));
    const y0 = min(...pts.map(p => p.y)), y1 = max(...pts.map(p => p.y)), z0 = min(...pts.map(p => p.z)), z1 = max(...pts.map(p => p.z)), back = z0 < -z1 ? z0 : z1, lift = .3 * (y1 - y0); let n = 0;
    pts.forEach((p, i) => { if (p.y < y0 + 1e-4 && abs(p.z - back) < 1e-4) { p.y += lift; const q = p.applyMatrix4(Mi); pa.setXYZ(i, q.x, q.y, q.z); n++; } });
    pa.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); console.log('clip18 barding hem', h.name, n, 'back', back > 0 ? '+z' : '-z', +lift.toFixed(3)); }); } }
const NONE = new Set(), UNIT = new Map(B.men.map(m => [m.id, m.unit]));
const hs = id => { let x = 7; for (const c of String(id)) x = (x * 31 + c.charCodeAt(0)) % 9973; return x / 9973; };
const act = (f, w, t, q = {}) => D.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
place(false);
const standAt = (fig, mark, p) => { const r = A.resolve(fig, mark, p); fig.poseFn(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true); };

// ================================================================== the left flank: where Chu's north end is when the wall reaches it, each lane's stop (leftWing.js leftMarks)
const S_HIT = SB.left(E.HIT);
const LMK = leftMarks(B, S_HIT), { TG, hits: HIT0, stops: STOPS } = LMK, at = along;
const { W0, C0, CE, L0, LE } = LMK;         // Corin faces the wall's left (his sword side is the way to Chu's flank); the wall faces its run
const STOP0 = min(...STOPS), V_RUN = (RUN_LEN + STOP0) / (E.HIT - E.GO - .1), LANE_ARR = STOPS.map(s => E.HIT + (s - STOP0) / V_RUN);
console.log('clip18 left', JSON.stringify({ TG, W0, C0, n: LMK.n, stops: STOPS.map(s => +s.toFixed(2)), hits: HIT0.map(h => h?.id ?? null), v: +V_RUN.toFixed(2), arr: LANE_ARR.map(a => +a.toFixed(2)) }));
const wallRoutes = wall.map((f, i) => { const s = slot(i), c = i % FILE, j = Math.floor(i / FILE), a = at(W0, s.f, s.r), st = STOPS[c + 1] + s.f, b = at(TG, st, s.r), b2 = at(TG, st + .35, s.r);
  const go = E.GO + .04 * abs(c - 3) + .05 * j + .05 * hash(i, 1), arr = LANE_ARR[c + 1] + .08 * j;
  return route([[0, a.x, a.z, { yaw: RYAW }], [go, a.x, a.z], [arr, b.x, b.z], [arr + .55, b2.x, b2.z], [END + 5, b2.x, b2.z, { yaw: RYAW }]]); });
const corinRun = route([[0, C0.x, C0.z, { yaw: CYAW }], [E.GO + .1, C0.x, C0.z], [LANE_ARR[0], CE.x, CE.z], [END + 5, CE.x, CE.z, { yaw: RYAW }]]);
const lucianRun = route([[0, L0.x, L0.z, { yaw: RYAW }], [E.GO + .02, L0.x, L0.z], [LANE_ARR[LANES.length - 1], LE.x, LE.z], [END + 5, LE.x, LE.z, { yaw: RYAW }]]);
const idleW = wall.map((f, i) => live(70 + i, REST, .025)), idleL = live(91, REST, .03);
// the boards: braced before the chest, then locked to the neighbour's (episode 2 clip 13's BRACE and LOCK, the sword gripped by the kit's grip)
const BRACE = { ...A.POSES.shieldBrace, twist: -.3, headYaw: .2, lean: .15, headRoll: 0 }, LOCK = { ...BRACE, armL: [1.0, -.14], elbowL: 1.12, lean: .22, twist: -.2, headYaw: .12, headPitch: .12 };
const braceOf = (f, base) => SW.grip(f, base, { side: 'R', blade: [0, 1, -.06], flat: [1, 0, 0] });
const WB = wall.map(f => [braceOf(f, BRACE), braceOf(f, LOCK)]);
const braceIdle = wall.map((f, i) => liveB(31 + 7 * i, WB[i][0], .2)), lockIdle = wall.map((f, i) => liveB(131 + 7 * i, WB[i][1], .12));
const CORIN_GUARD = A.carryArm(corin, A.addPose(A.POSES.ready, { lean: .1 }), 'guard'), LUCIAN_GUARD = A.carryArm(lucian, A.addPose(A.POSES.ready, { lean: .1 }), 'guard');

// ---- Corin's order: the body-acting test's Act II (bodyActingMoves.js 77-170), the captain's beats on Corin (the sweep down left out: the story ends his order on the levelled blade)
const CM = { x: C0.x, z: C0.z, yaw: CYAW, y: gT(C0.x, C0.z) };
const PR = A.posesFor(corin, { reaches: { commandDip: { R: { toward: [.62, -1, -.5], extend: .94, blade: [.5, -.8, -.2] } } } });
const T_RAISE = E.RAISE, T_COCKED = T_RAISE + 5 * FR, T_HANDS = T_RAISE + 13 * FR, T_POINT = T_HANDS + 12 * FR;
const ORDER_ROLL = -.06, FLAT = [0, 0, 1], bodyOnly = ({ armL, armR, elbowL, elbowR, wristL, wristR, shrugR, shrugL, liftR, liftL, ...b }) => b;
const bl = (deg, fwd = 0) => [cos(deg * D2R), sin(deg * D2R), fwd];
const swp = (body, Rr, blade, L = null) => { let p = { ...body, ...A.reach(corin, body, { blade: null, ...Rr }) }; if (L) p = { ...p, ...A.reach(corin, p, { side: 'L', blade: null, ...L }) }; return A.holdBlade(corin, p, { blade, flat: FLAT }); };
const HR = corin.height * (corin.baseScale ?? 1), fistOf = p => { standAt(corin, { x: 0, z: 0, yaw: 0, y: 0 }, p); const q = corin.handR.getWorldPosition(V()); return [q.x / HR, q.y / HR, -q.z / HR]; };
const SL = bodyOnly(PR.commandSlouch), UPB = bodyOnly(PR.commandRaise);
const B_STAND = { ...SL, lean: .42, spine: .16, twist: -.08, tilt: -.05, headYaw: .04, headRoll: .08, headPitch: .14 };
const STAND = swp(B_STAND, { toward: [.36, -1, .2], extend: .78 }, bl(-33, .06), { toward: [-.14, -.34, 1], extend: 1 });
const OUT_LOW = swp(A.addPose(A.blendPose(B_STAND, UPB, .28, corin), { headPitch: .04 }), { toward: [1, .03, .06], extend: .992, via: 'side' }, bl(-82, .03), { toward: [-.3, -.55, .75], extend: .78 });
const B_UP = { ...UPB, lean: -.03, spine: -.02, twist: .1, tilt: .04, headPitch: .12, headRoll: -.05, headYaw: -.05, hips: [-.01, -.01, .03] };
const UP = swp(B_UP, { toward: [.3, 1, .02], extend: .94, elbow: [1, -.3, -.1] }, bl(34), { toward: [-1, .04, .22], extend: .985 });
const B_COCK = { ...UPB, lean: -.17, spine: -.07, twist: .16, tilt: .07, headPitch: .26, headRoll: -.08, headYaw: -.1, hips: [-.02, -.02, .03] };
const B_OUT = { ...UPB, lean: .02, spine: .02, twist: .3, tilt: -.03, headPitch: -.06, headRoll: .04, headYaw: -.16, hips: [.01, 0, .05] };
const OUT = swp(B_OUT, { toward: [1, -.1, .16], extend: .975, via: 'side' }, bl(50, .05), { toward: [.18, -.8, .6], extend: .7 });
const B_HANDS = { ...SL, lean: .2, spine: .08, twist: .12, tilt: -.02, headPitch: .02, headRoll: .04, headYaw: -.04, hips: [.01, .02, .09] };
const B_CROUCH = { ...SL, lean: .47, spine: .12, twist: .06, tilt: -.04, headPitch: .3, headRoll: .06, headYaw: 0, hips: [.01, .035, .17] };
// the four poses whose blade can lie across his face, each made from its blade's line (the test's lines first)
const MAKE = {
  COCKED: bv => swp(B_COCK, { at: fistOf(UP), elbow: [1, -.42, -.12] }, bv, { toward: [-1, .2, .2], extend: .985 }),
  HANDS: bv => ({ ...swp(B_HANDS, { at: [.09, .5, .3], elbow: [.8, -.6, -.3] }, bv), twoHand: 1 }),
  CROUCH: bv => ({ ...swp(B_CROUCH, { at: [.11, .45, .42], elbow: [.8, -.6, -.3] }, bv), twoHand: 1 }),
  COIL: bv => ({ ...swp(A.addPose(B_CROUCH, { twist: -.22, lean: .03, hips: [-.02, -.01, .03], headYaw: -.2 }), { at: [.05, .42, .4], elbow: [.7, -.6, -.4] }, bv), twoHand: 1 }) };
const BL0 = { COCKED: [116, .25], HANDS: [46, .22], CROUCH: [41, .3], COIL: [52, .32] };
const PO = Object.fromEntries(Object.keys(MAKE).map(n => [n, MAKE[n](bl(...BL0[n]))]));
// the lens: found for the cocked sword and every tip of the order (round 02, B3: OUT_LOW, UP and COCKED's too), his men whole behind him (the test's frameFor, its numbers)
const tipIn = p => { standAt(corin, CM, p); return TIP.getWorldPosition(V()); };
let C_HOLD, CAM_C, LOOK_C;
const findLens = () => { const TIPS = [STAND, OUT_LOW, UP, PO.COCKED, OUT].map(tipIn);
  wall.forEach((g, i) => { const s = slot(i), p = at(W0, s.f, s.r); standAt(g, { x: p.x, z: p.z, yaw: RYAW, y: gT(p.x, p.z) }, REST); });
  standAt(lucian, { x: L0.x, z: L0.z, yaw: RYAW, y: gT(L0.x, L0.z) }, REST);
  standAt(corin, CM, PO.COCKED);
  C_HOLD = frameFor(corin, { size: 1, side: 'front', height: .32, fov: 52, weapon: 1, x: .3, also: [...wall.slice(0, 7), lucian, ...TIPS], margin: .03, tilt: ORDER_ROLL * 180 / PI });
  CAM_C = C_HOLD.pos.toArray(); LOOK_C = C_HOLD.look.clone(); };
// where the order's lens is at t (OWN.corin's own path: a 4% creep and a small arc round him)
const lensPosC = t => { const k = clamp((t - S.corin) / (S.flashL - S.corin)), a = .09 * k - .03, px = CAM_C[0] - CM.x, pz = CAM_C[2] - CM.z, c = cos(a), s = sin(a), lev = sm(T_POINT - .17, T_POINT + .3, t);
  const r = 1.03 - .04 * sm(S.corin, T_HANDS + .1, t) - .01 * lev; return V(CM.x + (px * c + pz * s) * r, CAM_C[1] + .04 * k, CM.z + (-px * s + pz * c) * r); };
// how much of his face the blade hides from that lens (rays from the lens to his face's front, as cineBodies.faceClear casts them from its own lenses)
const RAY = new T.Raycaster(), SWM = []; SWD?.traverse(o => { if (o.isMesh) SWM.push(o); });
const facePts = () => { const sk = corin.skull; if (!sk?.geometry) return []; sk.geometry.boundingBox ?? sk.geometry.computeBoundingBox(); const bb = sk.geometry.boundingBox, out = [];
  for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) out.push(sk.localToWorld(V(bb.min.x + (bb.max.x - bb.min.x) * (a + .5) / 7, bb.min.y + (bb.max.y - bb.min.y) * (.12 + .78 * (b + .5) / 7), bb.min.z - .001))); return out; };
const faceHid = (p, eye) => { standAt(corin, CM, p); const pts = facePts(); if (!pts.length || !SWM.length) return 0; let n = 0;
  for (const q of pts) { const d = q.clone().sub(eye), far = d.length(); RAY.set(eye, d.divideScalar(far)); RAY.far = far - .01; if (RAY.intersectObjects(SWM, false).length) n++; } return n / pts.length; };
const HELD = { COCKED: [T_COCKED, T_COCKED + .15], HANDS: [T_HANDS], CROUCH: [T_HANDS + .15, T_POINT - .2], COIL: [T_POINT - .1] };
const solveBlades = (apply) => { const out = {}; for (const n of Object.keys(MAKE)) { const [d, f] = BL0[n]; let best = null;
    for (const [dd, ff] of [[d, f], [d, -f], [d - 18, -f], [d - 18, f], [d + 18, -f], [d - 30, -f - .2], [d, -f - .3], [d + 30, -f], [d - 40, f]]) {
      const p = MAKE[n](bl(dd, ff)), hid = max(...HELD[n].map(tt => faceHid(p, lensPosC(tt)))); if (!best || hid < best.hid - .005) best = { p, hid, dd, ff }; if (hid <= .01) break; }
    out[n] = { deg: best.dd, fwd: +best.ff.toFixed(2), hid: +best.hid.toFixed(2) }; if (apply) PO[n] = best.p; }
  return out; };
findLens(); const SOLVE1 = solveBlades(true); findLens(); const SOLVE2 = solveBlades(false);
console.log('clip18 corin blades', JSON.stringify({ first: SOLVE1, then: SOLVE2, lens: CAM_C.map(v => +v.toFixed(2)) }));
const { COCKED, HANDS, CROUCH, COIL } = PO;
// the levelled blade shown to the lens where it is on the word (the order's lens at T_POINT), and his face turned to it (round 02, S-08)
const EYE_P = lensPosC(T_POINT + .2);
const LEVEL_A = { ...PR.commandRaise, ...A.reach(corin, PR.commandRaise, { toward: [1, .62, .18], extend: 1, blade: 'arm', flat: [0, 0, 1], via: 'side' }), ...A.reach(corin, PR.commandRaise, { side: 'L', toward: [-.35, -1, .1], extend: .8, blade: null }), tilt: -.1, twist: -.3, headYaw: 0 };
const LEVEL = (() => { const base = A.sameFlat(corin, COIL, A.showToLens(corin, LEVEL_A, { mark: CM, eye: EYE_P.toArray(), arm: true })); let best = null;
  for (let hy = -1; hy <= 1.001; hy += .1) { const p = { ...base, headYaw: hy }; standAt(corin, CM, p); const q = new T.Quaternion(); corin.head.getWorldQuaternion(q); const fw = V(0, 0, -1).applyQuaternion(q), hp = corin.head.getWorldPosition(V()), d = EYE_P.clone().sub(hp);
    const err = abs(wrapA(atan2(-d.x, -d.z) - atan2(-fw.x, -fw.z))); if (!best || err < best.err) best = { p, err, hy }; }
  console.log('clip18 level head', best.hy.toFixed(1), 'off the lens', (best.err / D2R).toFixed(0), 'deg'); return best.p; })();
const crouched = t => A.addPose(CROUCH, { spine: -.03 * sin((t - T_HANDS) * 9), headPitch: .03 * sin((t - T_HANDS) * 7), hips: [0, 0, .012 * sin((t - T_HANDS) * 9)] });
const corinAct = A.act(corin, {
  base: t => A.addPose(STAND, { spine: -.03 * sin(t * 2.1 + 1), shrugR: .01 * sin(t * 2.1 + 1), shrugL: .01 * sin(t * 2.1 + 1), headYaw: .05 * sin(t * 1.9), headPitch: -.04 * sin(t * 1.3), armL: [.07 * sin(t * 1.6), 0], elbowL: .12 + .1 * sin(t * 2.3), elbowR: .07 * sin(t * 1.7 + .5) }),
  beats: [
    { name: 'the sword swung up', at: T_RAISE, wind: OUT_LOW, hit: UP, anticipation: 5, top: 0, strike: 4, hold: 7, settle: 4, over: 0, sink: .02, cock: { to: COCKED, frames: 5 }, then: COCKED },
    { name: 'into both hands', at: T_HANDS, wind: OUT, hit: HANDS, anticipation: 4, top: 0, strike: 2, hold: 0, settle: 4, over: 0, sink: 0, swing: true, fold: true, reach: false, then: crouched },
    { name: 'the sword levelled', at: T_POINT, wind: COIL, hit: LEVEL, anticipation: 4, top: 0, strike: 4, hold: 9, settle: 6, over: .02, give: .15, swing: true, fold: true, then: LEVEL },
  ],
  leads: { ...A.LEAD, fore: .6, wrist: .6 },
  life: t => ({ headYaw: .1 * sin(t * 2.6 + 1) * sm(T_COCKED, T_COCKED + .2, t), headRoll: .03 * sin(t * 1.7), twist: .04 * sin(t * 2.1), spine: -.02 * sin(t * 3.3), keepIn: true }),
});
// ---- the wall's answer: each man's board up to the brace on his own frame after the levelled sword, never two together (the test's ANSWER: 7, 16, 11, 22 frames ...)
const ANS_F = [7, 16, 11, 22, 9, 19, 13];
const ANS = wall.map((f, i) => T_POINT + (ANS_F[i % FILE] + (i >= FILE ? 5 : 0) + Math.round(2 * hash(i, 7))) * FR);
const wallStand = (i, t) => { if (t >= E.GO) return lockIdle[i](t); const u = sm(ANS[i], ANS[i] + 6 * FR, t); return u <= 0 ? idleW[i](t) : u >= 1 ? braceIdle[i](t) : A.blendPose(idleW[i](t), braceIdle[i](t), u, wall[i]); };

// ---- the crash: the men of Chu each lane's front man reaches are thrown back from the frame he arrives; two go down where they stand; the men beside them answer (the battle's startle)
const HITS = HIT0.map((h, k) => h && { ...h, k, tf: LANE_ARR[k], tc: SB.left(LANE_ARR[k]), push: .55 + .35 * hash(h.idx, 3), side: hash(h.idx, 4) < .5 ? -1 : 1 }).filter(Boolean);
{ const pick = [2, 6, 3, 5, 1, 7].map(k => HITS.find(h => h.k === k)).filter(Boolean), downs = []; for (const h of pick) if (downs.length < 2 && !downs.some(d => abs(d.k - h.k) < 2)) downs.push(h); for (const h of downs) h.down = true; }
const HIT_BY = new Map(HITS.map(h => [h.id, h])), FACE_WALL = yawTo(-DIR[0], -DIR[1]);
const hitAlter = (st, s) => { const h = HIT_BY.get(st.id); if (!h || s < h.tc) return null; const u = clamp((s - h.tc) / .45), e = 1 - (1 - u) * (1 - u), d = h.push * e;
  const base = { ...st, x: st.x + DIR[0] * d, z: st.z + DIR[1] * d, yaw: st.yaw + wrapA(FACE_WALL - st.yaw) * .6 * min(1, u * 2), speed: 0, attack: 0, blowAt: null, fighting: false, startle: null, expr: 'pain',
    guard: .6 * (1 - .5 * u), lean: -.32 * sin(PI * min(1, u * 1.2)), roll: .15 * h.side * u, crouch: .08, phase: (st.phase ?? 0) + PI * 1.4 * u, stride: .45 * sin(PI * u) };
  if (h.down) { const v = clamp((s - h.tc - .18) / .55); if (v > 0) return { ...base, dead: v * v * (3 - 2 * v), fallDir: h.side, stride: 0, lean: 0, roll: 0, guard: 0, crouch: 0, expr: v < .97 ? 'pain' : 'dead' }; }
  return base; };
const CC = (() => { const a = [2, 3, 4, 5, 6].reduce((s, k) => s + STOPS[k], 0) / 5; return at(TG, a + .4, -.4); })();   // the middle of the front where it meets them
// ---- B-18 (2026-12-20, the user at 0:09: "when Luvale army approaches, Chu army has no reaction at all ... Some Chu soldiers should turn to Luvale army with fear on the faces and step/fall
// back"): Chu sees the hammer coming. 0.75-1.2 s before each lane's front man arrives (each lane its own time) the sight of the wall is an event of the battle's own startle (the tests':
// each man his own face, fear or shock, and his own body, a flinch, the board up, a look, never his neighbour's), from 1.6 m before that lane's man of Chu, to 8.5 m. Every man of Chu
// within it who is not in a fight turns to the wall, each in his own time (0.1-0.6 s apart, the further later) and his own way: the head first, then the body (the hammer-anvil test's
// TURNER: eyes, head, shoulders), the nearest (within 4.5 m) nearly round, the further in over their shoulders; the turn holds (his face stays to the wall, afraid). Some of the nearest,
// where nobody stands behind them, walk two steps back; two of those stumble and fall back where they stand (BODY_ACTING's fall: the battle's own `dead`, backward), both inside `crash`.
const SIGHT = HITS.map(h => ({ k: h.k, t: SB.left(S.sight) - .1 + .35 * hash(h.idx, 11), at: [h.x - DIR[0] * 1.6, h.z - DIR[1] * 1.6] }));   // (as the `sight` shot opens: the wall 1-2 s off)
{ const src = B.startleSources?.() ?? [], ev = src.filter(e => e.who === -1 && e.kind !== 'down' && e.kind !== 'arrow').map(e => ({ t: e.t, at: [e.x, e.z], r: e.r, kind: e.kind, ...(e.side ? { side: e.side } : {}) }));
  for (const e of SIGHT) ev.push({ t: e.t, at: e.at, r: 8.5, kind: 'sight', side: 'chu', faces: ['fear', 'shock'], bodies: ['flinch', 'board', 'look'] });
  for (const h of HITS) ev.push({ t: h.tc + .02, at: [h.x, h.z], r: 2.8, kind: 'blast', side: 'chu' });
  B.startle({ events: ev, boards: m => !/^jin|^wingJin|^qiArch|^hog|^qiCav/.test(m.unit), downs: true, arrows: true, seed: 3 });
  console.log('clip18 crash', JSON.stringify({ events: ev.length, hits: HITS.map(h => ({ k: h.k, id: h.id, t: +h.tf.toFixed(2), down: !!h.down })) })); }
const TURN = (() => {
  const map = new Map(), chuAll = B.men.filter(m => m.side === 'chu' && m.kind !== 'horse'), downBy = (m, s) => B.downs.some(d => d.id === m.id && d.t <= s);
  const wallEnds = [...wall.map((f, i) => { const sl = slot(i), c = i % FILE; return at(TG, STOPS[c + 1] + sl.f + .35, sl.r); }), ...HITS.map(h => ({ x: h.x + DIR[0] * h.push, z: h.z + DIR[1] * h.push }))];
  const clearBehind = (m, w, fd, t1, len, half) => { const inRect = p => { const dx = p.x - w.x, dz = p.z - w.z, a = dx * fd[0] + dz * fd[1], l = -dx * fd[1] + dz * fd[0]; return a > -.3 && a < len && abs(l) < half; };
    for (const o of chuAll) if (o !== m) for (const dt of [0, .4, .8, 1.5, 2.5, 4]) if (inRect(B.where(o.idx, t1 + dt))) return false;
    return !wallEnds.some(inRect); };
  for (const m of chuAll) {
    if (downBy(m, S_HIT + 1.5)) continue;
    let e = null, de = 1e9, w0 = null;
    for (const q of SIGHT) { const w = B.where(m.idx, q.t), d = hypot(w.x - q.at[0], w.z - q.at[1]); if (d < de) { de = d; e = q; w0 = w; } }
    if (!e || de > 8.5) continue;
    if ((m.pairs ?? []).some(p => p.end > e.t - .3 && p.from < e.t + 3)) continue;
    const st = B.state(m.idx, e.t); if (st.fighting || st.dead > 0) continue;
    const h1 = hash(m.idx, 21), h2 = hash(m.idx, 22), h3 = hash(m.idx, 23), h4 = hash(m.idx, 24), near = de < 4.5, t0 = e.t + .04 + .5 * h1 + .04 * de;
    const src = [e.at[0] - DIR[0] * 3, e.at[1] - DIR[1] * 3], yawW = yawTo(src[0] - w0.x, src[1] - w0.z), dl = hypot(w0.x - src[0], w0.z - src[1]) || 1, fd = [(w0.x - src[0]) / dl, (w0.z - src[1]) / dl];
    const f0 = B.state(m.idx, t0 + .3).startle?.face, face = f0 === 'fear' || f0 === 'shock' ? f0 : h3 < .6 ? 'fear' : 'shock';
    const q = { t0, yawW, fd, frac: near ? .7 + .25 * h2 : .3 + .2 * h2, dur: .35 + .2 * h4, face, de, k: e.k, step: 0 };
    if (near && !HIT_BY.has(m.id) && h3 < .5 && clearBehind(m, B.where(m.idx, t0 + .2), fd, t0 + .2, 1.1, .5)) q.step = .42 + .18 * h4;
    map.set(m.id, q);
  }
  // the two who fall: of the men who step back, the nearest to the wall where the ground behind is clear for a body, in lanes two apart, both falls inside `crash`
  const cand = [...map.entries()].filter(([id, q]) => !HIT_BY.has(id) && q.frac > .6 && q.de > 1.0 && q.de < 4.5).map(([id, q]) => { const m = B.men.find(x => x.id === id); return { id, m, q, tf: q.t0 + .2 + .6 + .1 }; })
    .filter(c => c.tf <= SB.left(S.crash + .6) && c.tf >= SB.left(S.crash + .05) && clearBehind(c.m, B.where(c.m.idx, c.tf), c.q.fd, c.tf, 2.3, .7)).sort((a, b) => a.q.de - b.q.de);
  const P = at(CC, 4.2, -5.2), A = at(CC, -.3, .6), ax = atan2(A.x - P.x, A.z - P.z), seen = w => { const d = hypot(w.x - P.x, w.z - P.z); return d > 3.5 && d < 10 && abs(wrapA(atan2(w.x - P.x, w.z - P.z) - ax)) < 26 * PI / 180; };   // (in the crash lens)
  cand.sort((a, b) => (seen(B.where(a.m.idx, a.tf)) ? 0 : 1) - (seen(B.where(b.m.idx, b.tf)) ? 0 : 1) || a.q.de - b.q.de);
  const falls = []; for (const c of cand) if (falls.length < 2 && !falls.some(o => abs(o.q.k - c.q.k) < 2)) { c.q.tf = c.tf; c.q.step = max(c.q.step, .45); falls.push(c); }   // (he backs two steps, stumbles, goes down)
  return map; })();
// (B-18 round 2, the lead: in `crash` the men nearest the wall turn heads and shoulders to the boards as they come in, from its first frame, so the turn is seen there too): each man
// looks at the wall itself, the front files where they are at that moment (weighted by nearness, so the look sweeps with them, never jumps); in `crash` the body comes further round
// (to 0.95 of the turn) and the near men lean back from it; the two who fall keep the turn they had, so they fall back over the ground cleared for them.
const FRONT = wallRoutes.slice(0, FILE), T_OF = s => s - SB.left(0), NEAR_END = [[corinRun, 20], [wallRoutes[0], 1]];
const CRASH_P = at(CC, 4.2, -5.2), CRASH_A = at(CC, -.3, .6), CRASH_AX = atan2(CRASH_A.x - CRASH_P.x, CRASH_A.z - CRASH_P.z);
const inCrash = (x, z) => { const dx = x - CRASH_P.x, dz = z - CRASH_P.z; return clamp((12 - hypot(dx, dz)) / 2) * clamp((.75 - abs(wrapA(atan2(dx, dz) - CRASH_AX))) / .15); };   // (0-1: who is in that lens, eased at its edges)
// (in `crash` the wall's near end, Corin at its head and its first two files, comes in on the lens's right, nearer the lens than the men of Chu: the men in that lens turn to it, so their faces
//  come round to the right of the frame; the turn from the whole wall to its near end is the turn seen in that shot)
const nearYaw = (x, z, s) => { const t = T_OF(s); let vx = 0, vz = 0; for (const [r, wt] of NEAR_END) { const w = r(t), dx = w.x - x, dz = w.z - z, d = hypot(dx, dz) || 1, k = wt / d; vx += dx * k; vz += dz * k; }   // (Corin bellowing at its head, and its first two files)
  return yawTo(vx, vz); };
const wallYaw = (x, z, s) => { const t = T_OF(s); let vx = 0, vz = 0; for (const r of FRONT) { const w = r(t), dx = w.x - x, dz = w.z - z, d = hypot(dx, dz) || 1, k = Math.exp(-d / 1.4) / d; vx += dx * k; vz += dz * k; }
  return yawTo(vx, vz); };
const FALL_MORE = .3;
const sightAlter = (st, s) => {
  const q = TURN.get(st.id); if (!q || s < q.t0 || st.dead > 0) return null;
  const t = T_OF(s), h = hash(st.idx ?? 0, 25), w2 = q.tf ? 0 : ease((t - S.crash + .06 - .2 * h) / (.3 + .15 * h));   // (in `crash`: further round, each in his own time)
  const near = q.de < 4.5, frac = q.frac + ((near ? 1 : .55) - q.frac) * w2, y0 = q.tf ? q.yawW : wallYaw(st.x, st.z, s);
  const cw = q.tf || !w2 ? 0 : w2 * inCrash(st.x, st.z), yT = cw ? y0 + wrapA(nearYaw(st.x, st.z, s) - y0) * cw : y0;
  const wH = ease((s - q.t0) / .22), wB = ease((s - q.t0 - .08) / q.dur), rel = wrapA(yT - st.yaw), b = rel * frac * wB;
  const keep = st.expr === 'pain' || st.expr === 'dead' || st.expr === 'fierce';
  const o = { ...st, yaw: st.yaw + b, headYaw: (st.headYaw ?? 0) * (1 - wH) + clamp(rel * wH - b, -1.25, 1.25), /* (from where the startle had his head: it snapped to 0 in one frame) */ ...(keep || wH < .4 ? {} : { expr: q.face }) };
  if (near) o.lean = (st.lean ?? 0) - (.08 + .14 * h) * wB - .1 * w2;   // (the near men lean back from it)
  // (2026-12-22, the lead: at 8.90 one big man near the middle still showed his back, chuInf1:78, the one who falls at 9.01: he had kept the turn of `sight`.) The two who fall look at the wall's near end too in
  // `crash`: the head all the way, the body a part of it (FALL_MORE: his fall is still over open ground), and the head comes back as he goes down
  const wf = q.tf ? ease((t - S.crash + .06) / .32) * inCrash(st.x, st.z) : 0;
  if (wf > 0) { const yN = nearYaw(st.x, st.z, s); o.yaw += wrapA(yN - o.yaw) * FALL_MORE * wf; o.headYaw = lerp(o.headYaw, clamp(wrapA(yN - o.yaw), -1.25, 1.25), wf); }
  if (q.step) { const p = clamp((s - q.t0 - .2) / .6), back = q.step * ease(p);   // (two steps back, walked: one stride cycle, the feet planted at its ends)
    o.x = st.x + q.fd[0] * back; o.z = st.z + q.fd[1] * back;
    if (p > 0 && p < 1) { o.phase = (st.phase ?? 0) + 2 * PI * p; o.stride = max(st.stride ?? 0, .4 * sin(PI * p)); o.lean = (o.lean ?? 0) - .22 * sin(PI * p); o.guard = max(st.guard ?? 0, .4 * sin(PI * min(1, p * 1.5))); } }
  if (q.tf) { const v = clamp((s - q.tf) / .55); if (v > 0) return { ...o, dead: v * v * (3 - 2 * v), fallDir: -1, stride: 0, lean: 0, roll: 0, guard: 0, crouch: 0, attack: 0, blowAt: null, fighting: false, startle: null, headYaw: o.headYaw * (1 - ease(v * 1.6)), expr: v < .97 ? 'fear' : 'dead' }; }
  return o;
};
const FALLS = [...TURN.entries()].filter(([, q]) => q.tf).map(([id, q]) => ({ id, t0: q.t0, tf: q.tf, de: q.de }));

// ---- the Longspoon flash: Luvale's wall at x -12 across the valley's neck (episode 2), facing the enemy (east): braced, then locked board to board as two of the second rank step into its holes
const LS_Y = 4, LSZ = [-4.2, -3.0, -.6, .6, 3.0, 4.2], LSH = [-1.8, 1.8];
const lsW = (x, z) => { const [wx, , wz] = placeAt2('longspoon', [x, LS_Y, z]); return { x: wx - OX, z: wz - OZ, y: LS_Y - LIFT }; };
const LSYAW = yawTo(1, 0);
const lsStep = LSH.map((z, k) => { const a = lsW(-13.55, z), b = lsW(-12, z); return route([[S.flashL - .55 - .06 * k, a.x, a.z, { yaw: LSYAW }], [S.flashL + .2 - .06 * k, b.x, b.z, { yaw: LSYAW }], [END, b.x, b.z, { yaw: LSYAW }]]); });

// ================================================================== the ridge: the five bearers of clip 13 (and the Emperor's), banners held high; in its flash each thrusts his pole up
const EAST = yawTo(1, 0), RY = z => gT(RX, z);
const DOWNS = bearers.map(f => armsOf(SW.armed(f, A.POSES.restStand, { toward: [.14, .62, .3], extend: .8, blade: [0, 1, 0], side: 'R' })));
const PEAK = k => S['ban' + k] + 7 * FR;
const banOver = (i, t) => { const k = BAN.indexOf(i); if (k < 0) return null; const a = S['ban' + k]; if (t < a - 1e-6 || t >= a + 9 * FR) return null;
  return A.blendPose(DOWNS[i], armsOf(BR.UPS[i]), sm(PEAK(k) - 4 * FR, PEAK(k), t), bearers[i], true); };
const FLASHES = flashMontage(S.ban0, BAN.map((b, k) => ({ name: 'ban' + k, scene: 'battle' })), { fps: FPS });
if (FLASHES.some((f, k) => abs(f.at - S['ban' + k]) > 1e-3)) throw new Error('clip18: the banner flashes are not the montage\'s');

// ================================================================== the wedge (HORSE_RIDING S9: R.wedge and R.troopKeys): Haldor at its point, the test's three Qi riders, two more of Qi, four of Westmarch
const WG = { x: 12, z: 74 }, WE = (() => { const n = hypot(.625, -.78); return [.625 / n, -.78 / n]; })(), WYAW = yawTo(WE[0], WE[1]), WLEN = 52;
const flat = (x, z) => gT(x, z);
const HORSE_OF = i => (i === 0 ? H.HALDOR : i <= 3 ? H['QC' + i] : horses[i - 4]);
const HSZ = Array.from({ length: 10 }, (_, i) => HORSE_OF(i)?.size ?? 1.68);
const SLOTS = R.wedge(10, { horses: HSZ, gap: 1.04, depth: 1.41, seed: 4 });
const PUSH_LEN = .45, GALLOP_T = (WLEN - GALLOP.v * .55 - .6) / GALLOP.v, T_END = E.PUSH + PUSH_LEN + 1 + GALLOP_T;
const LEADK = [[E.PUSH, WG.x, WG.z], ...charge([E.PUSH, WG.x, WG.z], [+T_END.toFixed(3), WG.x + WE[0] * WLEN, WG.z + WE[1] * WLEN], GALLOP)];   // stands until "CHARGE!", then the push, the gather, the gallop
const TK = R.troopKeys(LEADK, SLOTS, { groundAt: flat, size: HSZ[0] });
const wedgePaths = SLOTS.map((sl, i) => { const Kk = i === 0 ? LEADK : TK[i], d = i === 0 ? 0 : .05 * (sl.row ?? 1) + .06 * hash(i, 5);
  const keys = [[0, Kk[0][1], Kk[0][2], { stop: true }], ...Kk.map(([t, x, z]) => [+(t + d).toFixed(4), x, z])];
  return R.ridePath(keys, { horse: HORSE_OF(i), groundAt: flat, phase: sl.phase ?? .17 * i, tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09, yaw0: WYAW }); });
const LEAD = wedgePaths[0];
const ctxPose = (rider) => q => { const { x, z, yaw, ...rest } = q; W.ctx.pose(rider, { x, z, yaw, phase: 0, stride: 0 }, W.ctx.now, { y: GY, ...rest }); };
const MH = R.createMount(H.HALDOR, P.HALDOR, ctxPose(P.HALDOR));
const myMounts = riders.map((f, k) => R.createMount(horses[k], f, q => { const { x, z, yaw, ...rest } = q; act(f, { x, z, yaw }, NOW, rest); }));
const HAL = P.HALDOR, ARM = { charge: A.reach(HAL, {}, { side: 'R', toward: [.16, -.04, 1], extend: 1, blade: 'arm' }), level: A.reach(HAL, {}, { side: 'R', toward: [.12, -.05, 1], extend: 1, blade: 'arm' }), back: A.reach(HAL, {}, { side: 'R', toward: [.2, -.2, .85], extend: .8, blade: 'arm' }), ride: A.reach(HAL, {}, { side: 'R', toward: [.3, .55, 1], extend: 1, blade: 'arm' }) };
const QCARM = [1, 2, 3].map(k => A.reach(P['QC' + k], {}, { side: 'R', toward: [.3, .55, 1], extend: 1, blade: 'arm' }));   // (round 02, S-07: the blade up and forward on the arm's line, as Haldor's)
// "Sweep them back into the Heron!": the levelled sword drawn a hand back and thrust out to full on "Sweep", held, then a give (round 02, S-02: the hold lives)
const T_SWEEP = E.SWEEP + .07;   // the word "Sweep"
const halArm = t => { if (t >= E.PUSH) return A.addPose(A.blendPose(ARM.level, ARM.charge, ease((t - E.PUSH) / .35), HAL, true), { armR: [.012 * sin(t * 5), 0] });   // (round 02: levelled at the enemy through the charge, not raised)
  const back = sm(T_SWEEP - .3, T_SWEEP - .1, t) * (1 - sm(T_SWEEP - .1, T_SWEEP + .03, t)) + .15 * sm(T_SWEEP + .6, T_SWEEP + 1.1, t);
  return { ...A.blendPose(ARM.level, ARM.back, back, HAL, true), lean: .08 * sm(T_SWEEP - .1, T_SWEEP + .03, t) * (1 - sm(T_SWEEP + .5, T_SWEEP + 1.1, t)) }; };
const qiCav = new Set(B.men.filter(m => m.unit === 'qiCav').map(m => m.id));
const HIDE_WEDGE = new Set([...(W.HIDE.end ?? []), ...qiCav]);
// the ground answers the push-off: dust and dark clods from every hoof (the magic-vfx test's hoofDust and clods)
const hoofDust = A.createDustInstanced(mg, { color: 0xc9b48a, max: 420, life: .8, opacity: .5 }), clods = A.createDustInstanced(mg, { color: 0x5e4a30, max: 140, life: .5, size: 1.1, opacity: .8 });
for (const p of wedgePaths) for (const e of R.dustEvents(p, { from: E.PUSH, to: END, amount: .8 })) { hoofDust.burst(e, e.n); if (e.strength > .3) clods.burst({ ...e, strength: e.strength * 1.5, size: .22, low: .5, n: 2 }, 2); }
// (round 02, Gemini S-07) the wedge stands alive until "CHARGE!": a forehoof stamped (cineRide's pawing hoof, one leg, a beat), the head tossed
const STAMP = { 0: [[S.hero + .45, 1], [S.hero + 1.35, 0], [S.horse + .02, 1]], 2: [[S.hero + .85, 0]], 5: [[S.hero + 1.65, 1]], 7: [[S.hero + .2, 0]] };
const stamped = (i, st, t) => { const Ls = STAMP[i]; if (!Ls || t >= E.PUSH) return st; let k = 0, leg = 0; for (const [a, l] of Ls) { const v = sm(a, a + .16, t) * (1 - sm(a + .3, a + .48, t)); if (v > k) { k = v; leg = l; } }
  if (k <= .001) return st; const legs = st.legs.map((g, j) => (j === leg ? { ...g, pawed: .6 * k, planted: false, cap: Infinity } : g)); return { ...st, legs, hooves: legs, pitch: st.pitch + .03 * k, neck: (st.neck ?? 0) + .12 * k }; };
function wedgeAt(t) {
  const st0 = stamped(0, LEAD.at(clamp(t, LEAD.t0, LEAD.t1 - 1e-3)), t); H.HALDOR.visible = true; HAL.visible = true;
  MH.ride(st0, { path: LEAD, hands: 'left', extra: halArm(t) });
  for (let k = 1; k <= 3; k++) { const p = wedgePaths[k], q = WW.QCP[k - 1]; H['QC' + k].visible = true; P['QC' + k].visible = true; q.m.ride(stamped(k, p.at(clamp(t, p.t0, p.t1 - 1e-3)), t), { path: p, hands: 'left', extra: { ...QCARM[k - 1], lean: .12 * sm(E.PUSH, E.PUSH + 1, t) } }); }
  riders.forEach((f, k) => { const p = wedgePaths[k + 4]; horses[k].visible = true; f.visible = true; myMounts[k].ride(stamped(k + 4, p.at(clamp(t, p.t0, p.t1 - 1e-3)), t), { path: p, hands: 'reins', extra: { lean: .1 * sm(E.PUSH, E.PUSH + 1, t) } }); });
}
place(true);

// ================================================================== the director: each kind of shot draws its own
const shotOf = t => CUT.findLast(c => t >= c.at - 1e-6) ?? CUT[0];
const sNow = (sh, t) => (sh.kind === 'left' || sh.kind === 'pocket' ? SB.left(t) : sh.kind === 'ar' ? SB[sh.id === 'rear' ? 'rear' : sh.id](t) : sh.kind === 'ridge' ? SB.end1(S.ban0) : SB.wedge(t));
function hideMine() { for (const f of MINE) f.visible = false; for (const h of horses) h.visible = false; for (const g of flags) g.visible = false; }
// (round 02, Gemini B-11 in flank) Qi's archers and horse held behind the line are not statues: each looks about and shifts his weight on his own beat
const lifeAlter = (st, s) => { const un = UNIT.get(st.id); if (un !== 'qiArch' && un !== 'qiCav' || st.dead) return null; const h = hs(st.id);
  return { ...st, headYaw: (st.headYaw ?? 0) + .3 * sin(s * (1.1 + .5 * h) + 6.28 * h), lean: (st.lean ?? 0) + .035 * sin(s * (1.9 + .6 * h) + 9 * h) }; };
const ALTER = (st, s) => { const a = sightAlter(st, s); return hitAlter(a ?? st, s) ?? a ?? lifeAlter(st, s); };   // (B-18: the sight of the wall first; a man the wall reaches goes on from his turn)
function arAt(id, s, o = {}) { W.drawAt(id, s, W.TT[id] + (s - W.S0[id]), { alter: ALTER, ...o }); if (P.CAP) P.CAP.visible = false; }
// (round 02, Gemini F-02) the left flank: Tusker is on foot after his leap (clip 16), so neither he nor his hoglin is drawn there; the dragon, down by then, is not seen before the roar of `rear`
function offLeft() { const tk = P.TUSK; if (tk?.visible) { tk.updateMatrixWorld(true); const p = tk.getWorldPosition(V()); for (const g of W.beasts) if (g?.visible && /^HG/.test(g.name ?? '') && g.getWorldPosition(V()).distanceTo(p) < 2.5) g.visible = false; tk.visible = false; }
  if (W.dragon) W.dragon.visible = false; W.breath?.hide?.(); WW.arrowsHide?.(); }
function leftAt(t) {
  const s = SB.left(t); arAt(s < W.S0.end ? 'dragonGround' : 'end', s, { hide: NONE }); offLeft();   // (round 02, B1: every man of Chu drawn: the test's hide sets are its own lenses', and the lanes' men were in them)
  corin.visible = lucian.visible = true;
  if (t < E.GO) { const r = A.resolve(corin, CM, corinAct(t)); act(corin, { x: r.x, z: r.z, yaw: r.yaw, y: CM.y }, t, { ...r.q, y: CM.y }); }
  else { const p = corinRun(t), y = gT(p.x, p.z); act(corin, p, t, p.moving ? { ...A.runStyle(p, { carry: 'weapon' }), y } : { ...CORIN_GUARD, y }); }
  { const p = lucianRun(t), y = gT(p.x, p.z); act(lucian, p, t, p.moving ? { ...A.runStyle(p, { carry: 'weapon', who: { phase: 1.3 } }), y } : t < E.GO ? { ...idleL(t), y } : { ...LUCIAN_GUARD, y }); }
  wall.forEach((f, i) => { f.visible = true; const p = wallRoutes[i](t), y = gT(p.x, p.z);
    act(f, p, t, p.moving ? { ...A.runStyle(p, { carry: 'shield', weight: .7, who: { phase: .7 * hash(i, 8) } }), y } : { ...wallStand(i, t), y }); });
}
function flashAt(t) {
  for (const a of [...W.cast, ...W.beasts, W.dragon]) if (a) a.visible = false; W.crowds.hideAll?.();
  LSZ.forEach((z, k) => { const f = wall[k], p = lsW(-12, z), u = sm(S.flashL + (1 + .7 * k) * FR, S.flashL + (4 + .7 * k) * FR, t); f.visible = true; act(f, { x: p.x, z: p.z, yaw: LSYAW, y: p.y }, t, { ...A.blendPose(WB[k][0], WB[k][1], u, f), y: p.y }); });
  lsStep.forEach((rt, k) => { const f = wall[6 + k], p = rt(t), q = WB[6 + k][p.moving ? 0 : 1]; f.visible = true; act(f, p, t, { armL: q.armL, elbowL: q.elbowL, wristL: q.wristL, armR: q.armR, elbowR: q.elbowR, wristR: q.wristR, y: LS_Y - LIFT }); });
}
function ridgeAt(t) {
  arAt('end', SB.end1(S.ban0), { noCrowd: true }); for (const a of [...W.cast, ...W.beasts, W.dragon]) if (a) a.visible = false;
  poseBearers(BR, t, { act, groundAt: gT, yaw: EAST, over: banOver });
}
function arShot(sh, t) {
  const s = sNow(sh, t); arAt(sh.id === 'rear' ? 'dragonGround' : 'end', s);
  if (sh.id === 'rear') { HAL.visible = true; WW.haldor(s); }
}
function wedgeShot(t) { arAt('end', SB.wedge(t), { hide: HIDE_WEDGE }); wedgeAt(t); }

// the magic-vfx test's S17 `horse`, its own HORSE_CAM (40 degrees off the troop's middle to the lead's right, 9.4 m out, 2.15 m up, going back 0.85 of the lead's way; the look 1.55 m up,
// 0.2 m left of the middle, following 0.85 of his way): round 02, Q3
const horseBase = (() => { const A0 = LEAD.at(S.horse), Z0 = LEAD.at(S.horse + 3), n = hypot(Z0.x - A0.x, Z0.z - A0.z) || 1, ex = (Z0.x - A0.x) / n, ez = (Z0.z - A0.z) / n, qx = -ez, qz = ex;
  const S0s = wedgePaths.map(p => p.at(S.horse)), mf = S0s.reduce((s, q) => s + (q.x - A0.x) * ex + (q.z - A0.z) * ez, 0) / S0s.length, mr = S0s.reduce((s, q) => s + (q.x - A0.x) * qx + (q.z - A0.z) * qz, 0) / S0s.length;
  const Wf = (f, r, y) => [A0.x + ex * f + qx * r, y, A0.z + ez * f + qz * r], an = -40 * D2R, Dd = 9.4, back = .85, h = 2.15, ly = 1.55, fov = 46, lookR = .2, lk = .85;   // (round 02: the test's own numbers on his left: the screen direction of `hero`, his face open, his sword arm on the far side)
  return t => { const L = LEAD.at(t), go = (L.x - A0.x) * ex + (L.z - A0.z) * ez, dr = .45 * (t - S.horse); return cam(Wf(mf + (Dd + dr) * cos(an) + back * go, mr + (Dd + dr) * sin(an), GY + h), Wf(mf + lk * go, mr + lookR, GY + ly), fov); }; })();
const HCAM = (() => { const L0 = LEAD.at(S.horse), y = L0.yaw, a = 38 * D2R, dx = -sin(y) * cos(a) - cos(y) * sin(a), dz = -cos(y) * cos(a) + sin(y) * sin(a); return V(L0.x + dx * 30, GY + 3, L0.z + dz * 30); })(), AHEAD = V(WG.x + WE[0] * 40, GY + 1.8, WG.z + WE[1] * 40);

// ================================================================== faces: Corin's order and his line, Luvale's men, the bearers, the riders; Haldor's line (his face is the test's until it)
// (round 02, Gemini S-10) no battle smirk: STERN for the men who wait ('resolve' smiles; the alliance-rush test's D15); a spoken line is fury with its mouth left to the voice (fury's own open
// mouth held it open through the silences)
const STERN = { lidU: .22, lidL: .16, browY: -.45, browTilt: 14, smile: -.25, mouthW: 1.9, headPitch: -.05, stare: 1 };
const FURY_TALK = { lidU: .2, lidL: .2, browY: -.75, browTilt: 26, mouthW: 2.3, smile: -.5, teeth: 1, headPitch: -.1, stare: 1, body: -1 };
const actors = { corin, lucian, ...Object.fromEntries([...wall, ...bearers, ...riders].map(f => [f.name, f])) }, NAMES = Object.keys(actors);
const chuFlank = V(TG.x, GY + 1.5, TG.z);
const face = faceScript({ cast: actors, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { corin: STERN, lucian: STERN, ...Object.fromEntries([...wall, ...bearers, ...riders].map(f => [f.name, STERN])) },
  beats: [{ t: T_RAISE - .15, who: 'corin', emotion: 'fury', amount: .8, snap: true }, { t: T_POINT, who: 'corin', emotion: FURY_TALK, amount: 1, look: EYE_P }, { t: S.march, who: 'corin', emotion: FURY_TALK, amount: 1, look: chuFlank },
    ...wall.map((f, i) => ({ t: ANS[i], who: f.name, emotion: i < FILE ? 'shout' : 'fury', amount: .8 + .2 * hash(i, 9), look: i < FILE ? EYE_P : chuFlank })),
    { t: E.GO, who: 'lucian', emotion: 'fury', amount: .9, look: chuFlank }, ...wall.map((f, i) => ({ t: E.GO + .1 + .07 * i, who: f.name, emotion: 'fury', amount: .7 + .3 * hash(i, 9), look: chuFlank })),
    { t: LANE_ARR[0] - .15, who: 'corin', emotion: 'shout', amount: 1 }, ...wall.slice(0, FILE).map((f, c) => ({ t: LANE_ARR[c + 1] - .1, who: f.name, emotion: 'shout', amount: .9 })),
    ...BAN.map((b, k) => ({ t: S['ban' + k] + FR, who: bearers[b].name, emotion: k % 2 ? 'shout' : 'fury', amount: 1, snap: true })),
    ...riders.flatMap((f, i) => [{ t: E.PUSH - .1 + .04 * i, who: f.name, emotion: 'shout', amount: .9, snap: true }, { t: E.PUSH + .8 + .06 * i, who: f.name, emotion: 'fury', amount: .8 }])].sort((a, b) => a.t - b.t),
  lines: [{ ...LINES[0], emotion: FURY_TALK, amount: .9, after: FURY_TALK }, { ...LINES[1], emotion: FURY_TALK, amount: .9, after: 'fury' }] });
// Haldor's four lines; on "CHARGE!" his face turned to the horse lens (over his right shoulder, to the men behind him), then ahead; the test's three riders of Qi shout on the push
const castH = { haldor: HAL, QC1: P.QC1, QC2: P.QC2, QC3: P.QC3 };
const faceH = faceScript({ cast: castH, duration: END, cuts: CUT.slice(1).map(s => s.at), opening: { haldor: STERN, QC1: STERN, QC2: STERN, QC3: STERN },
  beats: [{ t: E.GOL - .05, who: 'haldor', emotion: FURY_TALK, amount: 1, look: HCAM }, { t: E.PUSH + .95, who: 'haldor', emotion: 'fury', amount: .8, look: AHEAD },
    ...[1, 2, 3].flatMap(k => [{ t: E.PUSH - .1 + .05 * k, who: 'QC' + k, emotion: 'shout', amount: .9, snap: true }, { t: E.PUSH + .8 + .07 * k, who: 'QC' + k, emotion: 'fury', amount: .8 }])].sort((a, b) => a.t - b.t),
  lines: LINES.slice(2).map(l => ({ ...l, emotion: FURY_TALK, amount: 1, after: FURY_TALK })) });

const POSED = { t: -1 };
const FACED = [...W.cast, ...MINE];
const directors = { battle: t => { NOW = t; const sh = shotOf(t);
  FP.sync(t);
  place(false);
  try {
    hideMine();
    if (sh.kind === 'left') leftAt(t); else if (sh.kind === 'pocket') flashAt(t); else if (sh.kind === 'ridge') ridgeAt(t); else if (sh.kind === 'ar') arShot(sh, t); else wedgeShot(t);
    for (const f of MINE) if (f.visible) f.updateMatrixWorld(true);
    face.apply(t, NAMES.filter(n => actors[n].visible), { headShare: .45 });
    if (t >= E.CH - .3 && HAL.visible) faceH.apply(t, ['haldor', ...(sh.kind === 'wedge' ? ['QC1', 'QC2', 'QC3'] : [])].filter(n => castH[n]?.visible), { headShare: .45 });
  } finally { place(true); }
  keepFaceSteps(FACED);   // (2026-12-24: last, after the layers' watch and the faces: a face's pieces before its skin, the hair before the head: faceSteps.js)
  POSED.t = t;
} };
const poseAt = t => { if (POSED.t !== t) directors.battle(t); mg.updateMatrixWorld(true); };
const reset = t => { NOW = t; hoofDust.update(t); clods.update(t); place(false); try { W.reset(); } finally { place(true); } };
// a lens found once on the figures as they are posed at another second (frameFor reads the pose it is given): the scene put back as it was after
const posedBuild = (t, make) => { const r = make(); directors.battle(t); place(false); return r; };
const poseFor = t2 => { directors.battle(t2); place(false); };

// ================================================================== the lenses (the group's frame; each through the group's offset; the flash's in the world)
const u = (t, id) => { const i = CUT.findIndex(c => c.id === id); return clamp((t - CUT[i].at) / ((CUT[i + 1]?.at ?? END) - CUT[i].at)); };
const HERO_LENS = { side: 'frontLeft', x: .2, fov: 56 },   // (round 02, Gemini S-07: d7 from his sword side put his fist and sword over his face; the front-left kept, and `horse` and `atlens` on his left with it)
  HERO_KEYS = [[2, 1.0], [6, 1.0], [10, 1.04], [12, 1.08], [14, 1.12], [20, 1.22], [26, 1.32], [32, 1.42], [38, 1.5], [50, 1.56], [62, 1.62]];   // (the camera-shots test's, cameraShotsFilm.js 324; held on to the shot's end)
// (round 02: every side on the cloth's face, which is turned to the bearer's front-left; the finial inside the picture too)
const FLASH_SPEC = [{ size: .5, side: -45, height: 'knee', tilt: 7, cloth: true }, { size: .85, side: -62, height: 'shin', tilt: -6, cloth: true }, { size: 1.6, side: -20, height: 'chest', tilt: 8, cloth: false },
  { size: 1.05, side: -30, height: 'knee', tilt: -7, cloth: true }, { size: .7, side: -52, height: 'ground', tilt: 6, cloth: true }];
const clothPts = b => { const c = flags[b].userData.cloth; c.updateMatrixWorld(true); flags[b].updateMatrixWorld(true); const bx = new T.Box3().setFromObject(flags[b]), cc = bx.getCenter(V());
  return [...[[-.47, -.75], [.47, -.75], [-.47, .75], [.47, .75]].map(([x, y]) => c.localToWorld(V(x, y, 0)).toArray()), [cc.x, bx.max.y + .05, cc.z]]; };
const LZ = {};
const OWN = {
  // the body-acting test's `command` lens: on the frame found for the cocked sword, a 4% creep and a small arc; it pans to the blade's side once the levelled blade is on its way
  corin: t => { const k = u(t, 'corin'), lev = sm(T_POINT - .17, T_POINT + .3, t), pan = .38 + .25 * lev, right = DIR;   // (his right: the way to Chu's flank)
    return few({ pos: lensPosC(t), look: LOOK_C.clone().lerp(V(CM.x + right[0] * pan, CM.y + 1.15 - .1 * lev, CM.z + right[1] * pan), lev), fov: C_HOLD.fov, roll: ORDER_ROLL }, [corin], 6, .8); },
  // the magic-vfx test's S16 `march` (runLens: from 8.4 m to 6.8 ahead of the runner, 1.4 m to his left, 0.6 m up, fov 50)
  march: t => { const w = corinRun(t), k = u(t, 'march'), d = lerp(8.4, 6.8, k), sd = -1.4, g = gT(w.x, w.z);
    return few(cam([w.x + DIR[0] * d + RT[0] * sd, g + .6, w.z + DIR[1] * d + RT[1] * sd], [w.x + DIR[0] * .6, g + 1.15, w.z + DIR[1] * .6], 50, .05 / D2R), [corin, lucian], 7, .8); },
  // the magic-vfx test's S15 `thin` (CROWD_SHOTS S4's turning wide) on the hosts closing, cut before they touch (round 02, M-12: on the meeting itself, lower and tighter, the far haze out of the top)
  flank: (() => { const w = CS.turningWide({ at: S.flank, len: S.sight - S.flank, centre: [CC.x, GY, CC.z], az: [128, 146], r: [31, 28], h: [13, 12], fov: 32, roll: [-2, 2], drift: [DIR[0] * 3, DIR[1] * 3] });
    return t => CS.deepLens(w(t), V(CC.x, GY + 1, CC.z), 6); })(),
  // B-18: `sight`, the head of Chu's north end as the wall comes at it (the hammer-anvil test's `turner`: the rank the riders come at, seen as it turns to them). Round 2 (the lead:
  // lower and nearer, 3-5 faces large): just over head height in the wall's path, 2.7 m short of the meeting, where no man of Chu stands and the wall's front is still behind the lens at the
  // cut (0.7 m at 8.43 s); the men of Chu turn from their sides and backs to it, so their faces come to the lens, afraid; focus on the nearest few
  sight: t => { const k = u(t, 'sight'), p = at(CC, -2.7 + .2 * k, -1.6), aim = at(CC, .8, .5), g = gT(p.x, p.z);
    return cam([p.x, g + 1.9, p.z], [aim.x, gT(aim.x, aim.z) + 1.25, aim.z], 46, -1 + 1.5 * k); },
  // the crash on the ground: the alliance-rush test's `meet` lens (knee height, 6.6 m off, rising from 0.42 to 0.6 m, fov 47 to 44, the roll -3 to 0) at the wall's left end, impactCam on the hits
  // (d9: from the wall's left end its near files hid the meeting: the same height and distance from ahead on its left, where no man of Chu stands, looking back at the boards as they come in)
  crash: (() => { const g = gT(CC.x, CC.z), aim = at(CC, -.3, .6), base = t => { const k = u(t, 'crash'), p = at(CC, 4.2 + .25 * k, -5.2 + .2 * k);
      return cam([p.x, gT(p.x, p.z) + lerp(.5, .62, k), p.z], [aim.x, g + lerp(1.05, 1.15, k), aim.z], lerp(47, 44, k), lerp(-3, 0, k)); };
    const first = [...HITS].sort((a, b) => a.tf - b.tf)[0], hits = [first, ...HITS.filter(h => h.down && h !== first)].filter(Boolean);
    const shake = impactCam(base, hits.map((h, n) => ({ t: h.tf, weight: n ? 2 : 3, felt: true, at: [h.x, gT(h.x, h.z) + 1, h.z], dir: [DIR[0], .15, DIR[1]] })));
    return t => few(shake(t), [corin, wall[1], wall[2]], 6, .8); })(),
  // the horse-riding test's S5 `rear`: low beside the horse's shoulder and ahead of it, looking up at the rear
  // (round 02, Gemini S-06: on his sword side, the test's own side, a little wider and lower in the look: his arm, sword and face clear of the barding, the hind hooves in)
  rear: (() => { const st = WW.HALP.at(30.62), fx = -sin(st.yaw), fz = -cos(st.yaw), rx = -fz, rz = fx, hY = 3.2;
    return t => { const k = u(t, 'rear'); return few(cam([st.x + fx * .85 * hY + rx * (1.75 - .065 * k) * hY, GY + .2 * hY, st.z + fz * .85 * hY + rz * (1.75 - .065 * k) * hY], [st.x + fx * .03 * hY, GY + (.56 + .03 * k) * hY, st.z + fz * .03 * hY], 47), [HAL], 5, .8); }; })(),
  // CAMERA_SHOTS S4's low hero: framedShot on HERO_KEYS (shotKind 'lowHero', from the front-left, the sword whole from frame 12)
  hero: t => { LZ.hero ??= posedBuild(t, () => framedShot({ pose: poseFor, subject: HAL, ease: false, keys: HERO_KEYS.map(([n, size]) => ({ t: S.hero + n * FR, ...shotKind('lowHero'), ...HERO_LENS, size, weapon: n >= 12 ? 1 : .5 })) }));
    return few(LZ.hero(t), [HAL], 8, .8); },
  // the magic-vfx test's S17 `horse`, its own HORSE_CAM (40 degrees off the troop's middle to the lead's right, 9.4 m out, 2.15 m up, going back 0.85 of the lead's way; the look 1.55 m up,
  // 0.2 m left of the middle, following 0.85 of his way): round 02, Q3; at most five in focus (fewSharp behind 3)
  // (d8: the test's HORSE_CAM saw the troop's middle and Haldor was behind its near horses: frameFor on him, from his front-left (the screen direction of `hero`), his two nearest riders in;
  //  held until the push, then following three quarters of his way, so the wedge comes at the lens; at most five in focus)
  horse: t => { LZ.horse ??= posedBuild(t, () => { poseFor(S.horse + .3); H.HALDOR.updateMatrixWorld(true); const p0 = H.HALDOR.getWorldPosition(V()), c = frameFor(HAL, { side: -38, height: 'chest', size: .52, fov: 46, x: .2, margin: .05, also: [P.QC1, P.QC2] });
      return { c, p0 }; });
    const { c, p0 } = LZ.horse, L = LEAD.at(t), d = V(L.x - p0.x, 0, L.z - p0.z); return few({ pos: c.pos.clone().addScaledVector(d, .75), look: c.look.clone().add(d), fov: c.fov, roll: c.roll ?? 0 }, [HAL, P.QC1, P.QC2], 3, .8); },
  // the magic-vfx test's S18 `above` (cineCrowdShots.overTheMass), nearer for a wedge of ten; looking 20-24 m ahead, at what they ride at (round 02, M-11)
  above: (() => { const over = CS.overTheMass(t => { const m = wedgePaths[4].at(t), L = LEAD.at(t); return { x: m.x, z: m.z, dir: [-sin(L.yaw), -cos(L.yaw)] }; }, { at: S.above, len: S.atlens - S.above, back: [18, 11], up: [15, 12], side: [2.5, 0], ahead: [20, 24], lookY: [1.2, 1.4], fov: 42, roll: [4, -2], ground: GY });
    return t => CS.deepLens(over(t), over(t).look.clone(), 6); })(),
  // the magic-vfx test's S19 `atlens` (HORSE_RIDING S9 ahead4): 8.6 m ahead of the point closing 1 m a second, 0.65 m up, looking back over him at the row behind (round 02, m2: the look 0.25 m higher, fov 50)
  atlens: t => { const L = LEAD.at(t), fx = -sin(L.yaw), fz = -cos(L.yaw), rx = cos(L.yaw), rz = -sin(L.yaw), Lb = 2.3 * 1.68 / 1.12, k = u(t, 'atlens'), d = 8.6 - 1.0 * k, s = -2.6 + .54 * Lb, s2 = -1.6;   // (round 02, Gemini S-08: the test's own side, the look higher, headroom over the levelled sword)
    return few(cam([L.x + fx * d + rx * s, GY + .65, L.z + fz * d + rz * s], [L.x - fx * 1.04 * Lb + rx * s2, GY + 1.95, L.z - fz * 1.04 * Lb + rz * s2], 50), [HAL, P.QC1, P.QC2], 8, .8); },
};
// the banners: CAMERA_SHOTS S12's flash montage: each flash framed by frameFor on its bearer at the top of his thrust (four sizes, a tilt each, the cloth inside the picture where it is in it), pushing in
BAN.forEach((b, k) => { OWN['ban' + k] = t => { LZ['ban' + k] ??= posedBuild(t, () => { poseFor(PEAK(k)); const sp = FLASH_SPEC[k];
    const c = frameFor(bearers[b], { ...shotKind('flash'), size: sp.size, side: sp.side, height: sp.height, tilt: sp.tilt, margin: .1, headroom: .08, ...(sp.cloth ? { also: clothPts(b) } : {}) });
    c.pos.y = max(c.pos.y, gT(c.pos.x, c.pos.z) + .35); console.log('clip18 flash', k, JSON.stringify({ fit: c.fit && { size: +(+c.fit.size).toFixed(2), short: c.fit.short }, pos: c.pos.toArray().map(v => +v.toFixed(1)) }));
    return pushIn(() => c, { from: S['ban' + k], rate: .3 }); });
  return few(LZ['ban' + k](t), [bearers[b]], 6, .8); }; });
const ENDP = W.pieces.end;
OWN.end1 = t => ENDP.cam(W.TT.end + (SB.end1(t) - W.S0.end));
// `end2` (round 02, Q2): frameFor on Haldor from his left, the four who run past him and the dragon they run at inside the picture; a slow push in
const FOUR = ['Q1', 'LS1', 'PG1', 'PG3'].map(n => P[n]).filter(Boolean);
// (round 02, both reviews: "ONE WILL!" on his face, big enough to read; then wider, the four and the dragon in) framedShot on two held keys and a wide one
// (d8: he rides west through the shot, so framedShot's fixed lenses lost him: each key is frameFor's lens kept where it is from his horse, and follows him; from his left, where his face is
//  turned, the dragon beyond him on his right-front)
// (d10: kept in the world's axes, the lens saw his back when his horse turned at the dragon: the offsets turn with the horse's heading)
const Y_UP = V(0, 1, 0), headingOf = root => { const d = root.getWorldDirection(V()); return atan2(d.x, d.z); };
const followKeys = (subject, root, keys) => { const K = keys.map(({ t: tk, ...o }) => { poseFor(tk); root.updateMatrixWorld(true); const p = root.getWorldPosition(V()), h = headingOf(root), oo = { ...o, also: typeof o.also === 'function' ? o.also() : o.also }; const c = frameFor(subject, oo);
    return { t: tk, pos: c.pos.clone().sub(p).applyAxisAngle(Y_UP, -h), look: c.look.clone().sub(p).applyAxisAngle(Y_UP, -h), fov: c.fov, roll: c.roll ?? 0 }; });
  return (tt, p, h) => { let i = 0; while (i < K.length - 2 && tt > K[i + 1].t) i++; const a = K[i], b = K[i + 1], k = sm(a.t, b.t, tt);
    return { pos: a.pos.clone().lerp(b.pos, k).applyAxisAngle(Y_UP, h).add(p), look: a.look.clone().lerp(b.look, k).applyAxisAngle(Y_UP, h).add(p), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll, b.roll, k) }; }; };
OWN.end2 = t => { LZ.end2 ??= posedBuild(t, () => { const dragonPts = () => { const d = W.dragon; if (!d?.visible) return []; d.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(d), c = bx.getCenter(V()); return [[c.x, c.y, c.z]]; };
    // (d9: a wide key fitted to the four and the dragon lost him; the dragon's wing and the four are in the picture beyond him from this side: a slow widening instead)
    const face = { side: -64, height: 'chest', fov: 44, x: .32, margin: .05 }; void dragonPts;
    return followKeys(HAL, H.HALDOR, [{ t: S.end2, ...face, size: 1.1 }, { t: S.end2 + .85, ...face, size: 1.04 }, { t: S.end2 + 1.5, ...face, size: .86 }]); });
  H.HALDOR.updateMatrixWorld(true); return few(LZ.end2(t, H.HALDOR.getWorldPosition(V()), headingOf(H.HALDOR)), [HAL, ...FOUR], 14, .8); };
const LS_LENS = { pos: V(...placeAt2('longspoon', [-6.6, LS_Y + 1.5, 2.4])), look: V(...placeAt2('longspoon', [-12, LS_Y + 1.75, -.2])), fov: 32, roll: 0 };   // (round 02, F-04: at the boards' height, the dark floor under them out of the bottom)
const SUN = { dir: LIGHT_MORNING.sun, color: '#ffe6c2', intensity: 2.8 }, HAZE = REED_HAZE;
// (round 02, the coordinator: the white band at the top of the high wides) G's lighter REED_HAZE_HIGH when haze.js has it, else the magic-vfx test's own range on REED_HAZE
const HAZE_HIGH = HZ.REED_HAZE_HIGH ?? { ...REED_HAZE, from: 92, reach: 212 }, HIGH = new Set(['flank', 'above']);
const SUBJ = { corin: [corin], march: [corin, lucian], flank: null, crash: [corin, wall[1], wall[2]], rear: [HAL], end1: [HAL], end2: [HAL], hero: [HAL], horse: [HAL], above: null, atlens: [HAL], ...Object.fromEntries(BAN.map((b, k) => ['ban' + k, [bearers[b]]])) };
const FP = flashPockets({ stage, shots: SHOTS, byShot: { flashL: 'longspoon' } });
const LENS = {}, LOOK = {};
for (const sh of CUT) {
  if (sh.kind === 'pocket') { const pin = pushIn(() => ({ ...LS_LENS, roll: -6 * D2R }), { from: sh.at, rate: .3 }), lk = FP.look(sh.id);   // (round 02, Gemini F-04: a push in, a roll, two in focus; the ground under them lit)
    LENS[sh.id] = t => { poseAt(t); return few(pin(t), [wall[2], wall[3]], 3.5, .8); };
    LOOK[sh.id] = { ...lk, exposure: (lk.exposure ?? 1) * 1.12, bounce: { color: '#f0d8c0', intensity: .9, az: 14, el: -14 }, subject: [wall[2], wall[3]], side: 'face' }; continue; }
  LENS[sh.id] = t => { poseAt(t); place(false); let c; try { c = OWN[sh.id](t); } finally { place(true); } return camW(c); };
  const subj = SUBJ[sh.id];
  LOOK[sh.id] = { name: 'natural', time: 'day', sun: SUN, subject: subj ?? (t => LENS[sh.id](t).look), ...(subj ? { side: 'face' } : {}), haze: HIGH.has(sh.id) ? HAZE_HIGH : HAZE, ...(subj ? {} : { air: { strength: .06 } }) };
}
const rig = createLookRig(stage, { default: 'natural' });
const shots = rig.shots(CUT.map(sh => ({ at: sh.at, scene: 'battle', name: sh.id, cam: LENS[sh.id], look: LOOK[sh.id] })));
console.log('clip18 windows', JSON.stringify(FP.windowCheck([...SHOTS.map(x => x.at), SHOTS.end])));
compactCast([...W.cast, ...W.beasts, ...MINE, ...horses], { rig, skipHidden: true });
const physics = createBake({ duration: END, from: 0 });

// ================================================================== the sound
const S2T = s => s - SB.left(0), SIGHT_T = SIGHT.map(e => S2T(e.t)).sort((a, b) => a - b);
const TIMES = { swordUp: S.end1 + (33.6 - SB.end1(S.end1)), alarm: max(S.sight + .06, SIGHT_T[0] + .1), alarm2: S.sight + .5 };   // (B-18: Chu's cries at the sight of the wall)
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: makeSound(TIMES), seed: 318, ...MIX, ...opts });
await D.mount({ shots, directors, reset, light: FP.light(() => F.light(LIGHT_MORNING), F.forgetLight), physics, soundtrack, wavBase64, watch: [] });
Object.assign(window.pilot, { cast: [...W.cast, ...MINE], fps: FPS, sound: makeSound(TIMES), solidsAllow: [], compact: compactPilot(), times: { ...S, ...E }, shotsList: CUT, debug: { W, D, mg, stage, F, camW, corin, lucian, wall, bearers, riders, horses, wedgePaths, TG, HITS },
  probe: () => { const r = p => p && [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], out = { t: NOW, shot: shotOf(NOW).id };
    place(false); try { poseAt(NOW); out.corin = r(corin.getWorldPosition(V())); out.handR = r(corin.handR.getWorldPosition(V())); out.tip = r(TIP.getWorldPosition(V())); out.lu0 = r(wall[3].getWorldPosition(V()));
      out.hal = r(HAL.getWorldPosition(V())); out.halHand = r(HAL.handR.getWorldPosition(V())); out.dragon = W.dragon?.visible ? r(W.dragon.getWorldPosition(V())) : null; out.TG = TG;
      out.four = FOUR.map(f => f.visible ? r(f.getWorldPosition(V())) : null); out.b18 = { sight: SIGHT.map(e => [e.k, +S2T(e.t).toFixed(2)]), falls: FALLS.map(f => [f.id, +S2T(f.t0).toFixed(2), +S2T(f.tf).toFixed(2), +f.de.toFixed(2)]) };
      const sh = shotOf(NOW); if (sh.kind === 'left') { const sb = SB.left(NOW); out.left = { slide: LMK.slide, filesHit: LMK.filesHit, sb: +sb.toFixed(2), stops: STOPS.map(v => +v.toFixed(2)), arr: LANE_ARR.map(v => +v.toFixed(2)), CC: [+CC.x.toFixed(1), +CC.z.toFixed(1)],
        hits: HIT0.map(h => h && { id: h.id, a: +h.a.toFixed(2), now: (w => [+w.x.toFixed(1), +w.z.toFixed(1)])(B.where(h.idx, sb)) }), front: wall.slice(0, 7).map(f => r(f.getWorldPosition(V()))) };
        if (sh.id === 'crash' || sh.id === 'sight') { const c = OWN[sh.id](NOW), P = c.pos, Lk = c.look, ax = atan2(Lk.x - P.x, Lk.z - P.z), fr = wall.slice(0, 7).map(f => f.getWorldPosition(V()));   // (B-18: the men of Chu in the crash lens, what each does)
          out.b18v = B.men.filter(m => m.side === 'chu' && m.kind !== 'horse').map(m => { const st0 = B.state(m.idx, sb), st = ALTER(st0, sb) ?? st0, dx = st.x - P.x, dz = st.z - P.z, d = hypot(dx, dz), an = wrapA(atan2(dx, dz) - ax) * 180 / PI;
            const dw = min(...fr.map(f => hypot(f.x - st.x, f.z - st.z))), r0 = st0.startle; return { id: m.id, d: +d.toFixed(1), an: +an.toFixed(0), dw: +dw.toFixed(1), sk: r0 ? `${r0.kind}/${r0.body}/${r0.face}/${r0.k.toFixed(2)}` : '', dy: +wrapA(st.yaw - st0.yaw).toFixed(2), hy: +(st.headYaw ?? 0).toFixed(2), dead: +(st.dead ?? 0).toFixed(2), f: !!st0.fighting, tq: (q => q ? `${S2T(q.t0).toFixed(2)}/${q.step.toFixed(2)}/${q.tf ? S2T(q.tf).toFixed(2) : "-"}/${q.face}` : "")(TURN.get(m.id)), ex: st.expr ?? "" }; })
            .filter(o => abs(o.an) < 30 && o.d < 16).sort((a, b) => a.d - b.d).slice(0, 40); }
        if (NOW < S.crash + .2) out.chuMap = B.men.filter(m => m.side === 'chu' && m.kind !== 'horse' && !B.downs.some(d => d.id === m.id && d.t <= S_HIT)).map(m => { const w = B.where(m.idx, S_HIT), dx = w.x - TG.x, dz = w.z - TG.z; return [+(dx * DIR[0] + dz * DIR[1]).toFixed(1), +(dx * RT[0] + dz * RT[1]).toFixed(1), m.unit]; }).filter(([a, l]) => a > -6 && a < 14 && abs(l) < 14); }
      if (sh.kind === 'pocket') { const p = wall[2].getWorldPosition(V()), ray = new T.Raycaster(p.clone().add(V(0, 1.5, 0)), V(0, -1, 0)), hit = ray.intersectObjects(scene.children, true).find(h => !h.object.isSkinnedMesh && h.object.visible && !MINE.some(f => { let o = h.object; while (o) { if (o === f) return true; o = o.parent; } return false; }));
        const up = new T.Raycaster(p.clone().add(V(0, 2.2, 0)), V(0, 1, 0)).intersectObjects(scene.children, true).filter(h => h.object.visible)[0];
        out.lsGround = hit && { name: hit.object.name, type: hit.object.type, mat: hit.object.material?.type, color: hit.object.material?.color?.getHexString?.(), vc: !!hit.object.material?.vertexColors, d: +hit.distance.toFixed(2) }; out.lsAbove = up && { name: up.object.name, d: +up.distance.toFixed(1) }; } } finally { place(true); }
    return out; } });
