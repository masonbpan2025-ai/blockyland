import '../../../cineCanvas.js';
import * as T from 'three';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { route, timed } from '../../../cineGait.js';
import * as Camera from '../../../cineCrowdShots.js';
import { frameFor, pushIn, truck } from '../../../cineShots.js';
import { smearOf } from '../../../cineCamera.js';
import * as FS from '../../../cineFigureSurface.js';
import { faceScript } from '../../../cineFaceAct.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as DR from '../../../cineDrum.js';
import * as C from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import { makeField } from './redwater/field.js';
import { buildTemplates, createHosts, createWakes } from './redwater/hosts.js';
import * as RB from './redwater/battle.js';
import * as WD from './redwater/waders.js';
import { bannerGroup, CHU_BANNER } from './redwater/props.js';
import { DRUMS, E, END, FPS, FRAMES, LINES, RW0, S, SHOTS, rwOf } from './clip04/timeline.js';
import { MIX, makeSound } from './clip04/sound.js';
export { END, E, FPS, FRAMES, LINES, S, SHOTS, MIX };

// Clip 4 (I.2b, the Redwater), the full order, 2026-12-18. The field, the hosts and the battle's clock are the shared module's (clips/redwater/), so clips 3-6
// draw the same men in the same places: Chu's column wades on, its men climb out up the north bank and walk to their places in the line (battle.js chuForming:
// crowd-shots' `marching`, then each man along his own lane to his file and up it, then crowd-shots' `standing`, each his own stance: BODY S1); the few at the
// column's head are full figures (CROWD S11-S12), one stopping dead on the bank top and the one behind bumping into him (boards knock, boards out of line); Milo's
// despair is facial-acting S4; Sorin's big wave is arm-acting G2 (cineGesture wave, high 1.6, his free left hand; the book shut in his right fist); the cut away
// on the rule is three of Chu dressing into a line on the bank top, one pushing his helmet straight (a hand to his own temple: cineGesture's spot); after a lapse
// of time the line is formed: CROWD S1's standArc (crowd-shots passAndRise) along its front rank and up over it; a captain shoves a straggler into his place
// (BODY S11's shove: the hand on the back by cineGesture's spot `back` of the other man, the answer on the hit frame); on the far bank by Zoltan four drummers
// come out to their drums (the drumming kit: makeDrum, drummer, drumFace), Zoltan raises his fist from the saddle (cineGesture cheer), the drums begin a slow
// march, and the beat doubles down the line, drum by drum (DRUM S5-S8). The end is the long lens of clip 3's end again: Chu's line now on this side, three to one.
const field = await makeField({ clear: [[8, 40, 9, 19]] });    // (the reeds before the drums and past them, seen from over the water and down the line)
const { stage, scene, at, W2, OX, OZ, standY, wadeY } = field;
const { PI } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const bump = (a, b, c, d, t) => smooth(a, b, t) * (1 - smooth(c, d, t));
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);                       // (a figure at yaw 0 faces -z, north)
const groundY = (x, z) => (z > -15.5 ? wadeY(z) : standY(x, z));
const POST = t => t >= S.form;                                            // (after the lapse of time)

// ================================================================== the cast (cast.html's figures, made by the same calls; the few in the hosts are their kinds with their own faces)
const KIT_PROPS = ['sword', 'axe', 'trident', 'dagger', 'daggerL', 'daggerR', 'shield', 'bow', 'spear', 'potion'];
const strip = (f, names) => { for (const k of names) { const p = f.props?.[k]; if (p) { p.parent?.remove(p); delete f.props[k]; } } return f; };
const entryOf = id => CAST.find(e => e.id === id);
async function build(id, name, make = null) { const { figure } = await buildEntry(make ? { ...entryOf(id), make } : entryOf(id)); figure.name = name; return figure; }
const chuMan = (k, name) => build('chuSwordsman0', name, () => strip(C.bogBoatman(k), KIT_PROPS));
const [sorin, milo, zoltan, horse] = await Promise.all([build('sorinDuke', 'sorin'), build('milo', 'milo'), build('zoltan', 'zoltan'), build('chuWarhorse', 'zoltanHorse')]);
const HEAD = await Promise.all([1, 2, 3].map((k, i) => chuMan(k, `chu${i}`)));   // (clip 3's three at the column's head)
const bearer = await chuMan(5, 'bearer'); strip(bearer, ['sword']);                // (his right hand holds the banner's pole)
const captain = await chuMan(6, 'captain'); strip(captain, ['sword']);             // (his sword hand free for the shove; his board on his left arm)
const straggler = await chuMan(7, 'straggler');
const DRUMMER = await Promise.all([8, 12, 13, 14].map((k, i) => chuMan(k, `drum${i}`)));
for (const f of DRUMMER) strip(f, ['sword', 'shield', 'board']);                    // (a drummer carries his two sticks)
horse.visible = true; scene.add(horse);
const HORSE_FLOOR = (() => { let n = 0; horse.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.userData?.surfaceFloor) { m.emissiveIntensity = 4.2; n++; } });
  if (!n) n = FS.floorMaterials(horse, { level: .3 });
  if (!n) horse.traverse(o => { for (const m of [].concat(o.material ?? [])) if (m?.emissive && m.color) { m.emissive.copy(m.color).multiplyScalar(.45); n++; } });
  return n; })();   // (clip 3's: the black warhorse's coat lit faintly from within, so it reads in the overcast)
const cast = [sorin, milo, zoltan, ...HEAD, bearer, captain, straggler, ...DRUMMER];
const story = { id: 'broken-blocks-4-clip04', subsEndAtCut: true, title: '破碎方块纪元', englishTitle: 'The Exiled Hegemon · The Redwater', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0,
  posterTime: E.SHOVE + .1, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const upper = p => { const { footL, footR, hips, x, z, yaw, phase, stride, ...rest } = p; return rest; };
const REST = A.addPose(A.POSES.restStand, { lean: .04, spine: .04, headPitch: .02 });
const live = (seed, base = REST, energy = .05) => { const i = A.idle(seed, { base, energy, kinds: ['adjust', 'glance'] }); return t => upper(i(t)); };
const handOf = (f, side = 'R') => { f.updateMatrixWorld(true); return f['hand' + side].localToWorld(V(0, -.12, .05)); };
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .32, 0)); };
const show = (f, on) => { f.visible = on; };
// (round 02) a held blade turned about the wrist onto a line, after the figure is posed (the weapon's own +y is its blade's line): BODY S7's sword at the
// sky on the forearm's line; the helmet push's blade back over the shoulder, behind the head
function turnBlade(fig, side, want, k) {
  if (k <= 0) return; const w = fig.props?.weapon ?? fig.props?.sword, hand = fig['hand' + side]; if (!w || !hand) return;
  fig.updateMatrixWorld(true); let o = w; while (o && o !== hand) o = o.parent; if (!o) return;
  const have = V(0, 1, 0).applyQuaternion(w.getWorldQuaternion(new T.Quaternion())).normalize(), to = want().normalize();
  const hw = hand.getWorldQuaternion(new T.Quaternion()), target = new T.Quaternion().setFromUnitVectors(have, to).multiply(hw);
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(hw.slerp(target, Math.min(1, k)))); hand.updateMatrixWorld(true);
}

// ================================================================== the marks (the Redwater's own coordinates: x east, z south; the knoll's top y 8, the banks y 4)
const { KNOLL } = field, TOP = KNOLL.top, BANK = 4;
const SO = [-48.4, -55.7], FORD = [-4, 0];                                    // (clip 3's: Sorin on the knoll's top, Milo at his right)
const FW = (() => { const dx = FORD[0] - SO[0], dz = FORD[1] - SO[1], L = Math.hypot(dx, dz); return [dx / L, dz / L]; })(), RT = [-FW[1], FW[0]];
const YAW_S = yawToward(...FW);
const off = (p, r, f) => [p[0] + RT[0] * r + FW[0] * f, p[1] + RT[1] * r + FW[1] * f];
const MI = off(SO, 1.25, .25);
const Mk = (xz, yaw, y) => { const [wx, wz] = W2(xz[0], xz[1]); return { x: wx, z: wz, yaw, y }; };
const XZ = (p, y) => P(p[0], y, p[1]);
const MID = [(SO[0] + MI[0]) / 2, (SO[1] + MI[1]) / 2];
const CHU_PT = () => P(-4, BANK + 1.8, -24);                                  // (what Sorin waves at: the middle of Chu's line on the bank)
const ZO = [9.2, 19.6], YAW_Z = .35, ZF = [-Math.sin(YAW_Z), -Math.cos(YAW_Z)], ZR = [-ZF[1], ZF[0]];
const BE = [ZO[0] + ZR[0] * 1.7 - ZF[0] * 1.9, ZO[1] + ZR[1] * 1.7 - ZF[1] * 1.9];   // (round 02: beside the horse's right flank by its rump, clear of its chest, the banner seen held)
// the column's head (clip 3's three): files 2-4 of its first rank
const HEAD_SLOTS = [2, 3, 4].map(c => RB.COLUMN_SLOTS.find(s => s.row === 0 && s.col === c)), HEAD_SET = new Set(HEAD_SLOTS.map(s => s.id));
// the straggler: the east end of the middle block's back rank (chuInf0, its third rank), whose copy he stands in for after the lapse of time
const SPOTS = new Map(RB.UNITS.filter(u => u.side === 'chu').flatMap(u => Camera.standing(u, 0).map(e => [e.key, e])));
const STRAG = (() => { const u = RB.UNITS.find(v => v.id === 'chuInf0'), back = Math.max(...u.slots.map(s => s.row)); const s = u.slots.filter(q => q.row === back).sort((a, b) => SPOTS.get(b.id).x - SPOTS.get(a.id).x)[0]; return { id: s.id, ...SPOTS.get(s.id) }; })();
const STRAG_SET = new Set([STRAG.id]);
// the drums: four in a row on the far bank east of Zoltan, before the waiting host's east block, facing north across the water
const DRUM_AT = [14.6, 17.2, 19.8, 22.4].map(x => [x, 16.4]);   // (4 m before the host's front rank, a little ahead of Zoltan)

// ================================================================== Sorin: the book shut in his right fist at his side (the cast page's carry); his free left hand waves (G2), twice
const ps = G.perform(sorin);
const WAVE_TO = () => P(-4, TOP + 1.7, -24);                                  // (round 02: aimed at his own head's height, so the hand goes over his head)
ps.add(E.WAVE, G.wave(sorin, { side: 'L', to: WAVE_TO, swings: 3, high: 1.6, size: 1.15, tempo: 1.2 }));
ps.add(E.WAVE2, G.wave(sorin, { side: 'L', to: WAVE_TO, swings: 2, high: 1.0, size: 1.0, tempo: 1.0 }));
const idleS = live(31, A.addPose(REST, { lean: .02, headPitch: .04 }), .04);
function sorinAct(t) { const w = Mk(SO, YAW_S, TOP), q = ps.pose(t, w, { ...idleS(t), y: TOP }); act(sorin, w, t, q); }
// ================================================================== Milo: his line leant toward his duke, the shoulders up (no arm move); at the wave he sags
const pm = G.perform(milo);
pm.add(E.LINE_MILO - .2, { body: [{ f: 0, v: {} }, { f: 8, v: { lean: .05, shrugL: .06, shrugR: .06, headPitch: .06 }, ease: 'inout' }, { f: 100, v: { lean: .05, shrugL: .06, shrugR: .06, headPitch: .06 } }, { f: 122, v: {}, ease: 'inout' }], frames: 122 });
pm.add(E.LINE_SO + .4, { body: [{ f: 0, v: {} }, { f: 18, v: { lean: .05, spine: .06, shrugL: -.03, shrugR: -.03, headPitch: -.06 }, ease: 'inout' }, { f: 260, v: { lean: .05, spine: .06, headPitch: -.06 } }], frames: 260 });
const idleM = live(43, A.addPose(REST, { lean: .05, headPitch: .02 }), .05);
function miloAct(t) { const w = Mk(MI, YAW_S, TOP), q = pm.pose(t, w, { ...idleM(t), y: TOP }); act(milo, w, t, q); }

// ================================================================== the few at the column's head (before the lapse of time): up out of the water and up the bank, tangled
// chu0 is out first and goes the wrong way, looking for his place; chu1 stops dead on the bank top to look about; chu2, late (he slips on the shelf), runs
// into chu1's back: their boards knock, chu1 lurches a step, chu2 stops short and steps round him. Then the three go up the bank (off screen) and, on the rule,
// dress into a line, one pushing his helmet straight. Each board comes down in its own time (boards out of line).
const HX = HEAD_SLOTS.map(s => RB.COLUMN.x + s.right);
const Z0 = HEAD_SLOTS.map(s => RB.columnSpot(s, RW0).z - WD.HEAD_GAP);       // (where clip 3 left them)
const HL = [[-5.65, -21.8], [-4.25, -21.8], [-2.85, -21.8]];                // (where they dress into a line: north of the lanes, south of the middle block's back rank)
const key = (t, x, z, o) => (o ? [t, ...W2(x, z), o] : [t, ...W2(x, z)]);
const NORTH = { yaw: 0 };
const headRoutes = [
  [key(-2, HX[0], Z0[0] + 1), key(0, HX[0], Z0[0]), key(2.5, HX[0], -16.6), key(3.4, HX[0] - .5, -17.1), key(4.6, HX[0] - 1.15, -17.35, { yaw: 1.2 }), key(5.7, HX[0] - 1.15, -17.35),
    key(8.0, HL[0][0], HL[0][1], NORTH), key(13.0, HL[0][0], HL[0][1], NORTH), key(13.55, HL[0][0] + .25, HL[0][1] + .05, NORTH), key(S.form + 1, HL[0][0] + .25, HL[0][1] + .05)],
  [key(-2, HX[1], Z0[1] + 1), key(0, HX[1], Z0[1]), key(2.8, HX[1], -16.85), key(3.1, HX[1], -17.0, NORTH), key(E.BUMP, HX[1], -17.0), key(E.BUMP + .45, HX[1] - .05, -17.55, NORTH), key(5.9, HX[1] - .05, -17.55),
    key(8.4, HL[1][0], HL[1][1], NORTH), key(S.form + 1, HL[1][0], HL[1][1])],
  [key(-2, HX[2], Z0[2] + 1), key(0, HX[2], Z0[2]), key(1.5, HX[2], -15.0), key(2.4, HX[2], -15.05), key(3.6, HX[2] - .7, -16.3), key(E.BUMP, HX[2] - .85, -16.45), key(4.6, HX[2] - .85, -16.45),
    key(5.4, HX[2] - .6, -17.3), key(6.2, HX[2] - .6, -17.3), key(8.8, HL[2][0], HL[2][1], NORTH), key(13.3, HL[2][0], HL[2][1], NORTH), key(13.85, HL[2][0] - .2, HL[2][1] - .05, NORTH), key(S.form + 1, HL[2][0] - .2, HL[2][1] - .05)],
].map((keys, i) => route(keys, { leg: HEAD[i], accel: .25 }));
const UP = HEAD.map((f, i) => upper(WD.boardUp(f, i)));
const LINE3 = A.lineup(3, 77, { kinds: [['glance', 'shiftFoot'], ['shiftFoot', 'glance'], ['glance', 'shiftFoot']], energy: .05 });   // (round 02: tall, low, wide; each his own looks and periods)
const ARM_KEYS = ['armL', 'armR', 'elbowL', 'elbowR', 'wristL', 'wristR', 'shrugL', 'shrugR', 'liftL', 'liftR'];
const noArms = q => { const o = { ...q }; for (const k of ARM_KEYS) delete o[k]; return o; };
const idleUp = HEAD.map((f, i) => live(71 + i, UP[i], .03)), idleDown = HEAD.map((f, i) => t => noArms(upper(LINE3[i](t))));
const DOWN_AT = [[2.6, 3.3], [E.BUMP + .7, E.BUMP + 1.4], [5.4, 6.2]];       // (each board comes down in its own time)
// chu1's helmet pushed straight on the rule (his sword hand to his temple: the fist on the coif's side, pushed up and back, down again)
const pH = G.perform(HEAD[1]);
{ const tgt = { spot: 'temple', of: HEAD[1], side: 'R', gap: .02 }, hand = { palm: 'in', fingers: 'fwd' };   // (a handshake's grip at the temple, the elbow out and back: the blade stands up past the head, never down across a face)
  pH.add(E.HELM, { R: [{ f: 0, rest: true }, { f: 9, ...tgt, off: [0, -.02, .03], ease: 'inout', bow: .1, hand, elbow: [.7, 0, -.7] }, { f: 13, ...tgt, off: [0, .03, -.03], ease: 'soft', bow: 0, hand, drag: 0, elbow: [.7, .05, -.7] },
    { f: 16, ...tgt, off: [0, .03, -.03], hand, drag: 0, elbow: [.7, .05, -.7] }, { f: 31, rest: true, ease: 'inout', bow: .06, poleLead: 2 }],
    body: [{ f: -3, v: {} }, { f: 9, v: { headPitch: -.05, headYaw: .05, shrugR: .04 }, ease: 'inout' }, { f: 13, v: { headPitch: .03, headYaw: .02, shrugR: .04 }, ease: 'soft' }, { f: 34, v: {}, ease: 'inout' }], frames: 34 }); }
function headAct(t) {
  HEAD.forEach((f, i) => {
    show(f, !POST(t)); if (POST(t)) return;
    const w = headRoutes[i](t), lx = w.x - OX, lz = w.z - OZ, y = groundY(lx, lz);
    const [a, b] = DOWN_AT[i]; let k = smooth(a, b, t);
    if (i === 1) k = Math.max(k, .45 * smooth(E.BUMP, E.BUMP + .15, t));            // (the knock tips his board half down, askew, before he lowers it)
    let q = k <= 0 ? { ...idleUp[i](t), y } : k >= 1 ? { ...idleDown[i](t), y } : { ...A.blendPose(idleUp[i](t), idleDown[i](t), k, f), y };
    const look = i === 0 ? bump(3.3, 3.6, 5.2, 5.6, t) * .45 * Math.sin(2.2 * (t - 3.3)) : i === 1 ? bump(3.1, 3.3, 3.85, 3.95, t) * .4 * Math.sin(2.6 * (t - 3.1) + .5) : 0;
    const jolt = i === 1 ? bump(E.BUMP, E.BUMP + 2 / FPS, E.BUMP + 6 / FPS, E.BUMP + 14 / FPS, t) : 0, check = i === 2 ? bump(E.BUMP - 1 / FPS, E.BUMP + 1 / FPS, E.BUMP + 5 / FPS, E.BUMP + 12 / FPS, t) : 0;
    q = A.addPose(q, { headYaw: look, lean: .12 * jolt - .08 * check, headPitch: .08 * jolt - .05 * check });
    const wp = { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y };
    if (i === 1) q = pH.pose(t, wp, q);
    act(f, wp, t, q);
    if (i === 1) turnBlade(f, 'R', () => V(.25, .6, .76).applyQuaternion(f.getWorldQuaternion(new T.Quaternion())), bump(E.HELM + 3 / FPS, E.HELM + 9 / FPS, E.HELM + 16 / FPS, E.HELM + 26 / FPS, t));   // (the blade back over his shoulder while the fist is at his temple)
  });
}
const headWakes = t => (POST(t) ? [] : HEAD.map((f, i) => { const w = headRoutes[i](t), z = w.z - OZ; return z > -14.5 ? { x: w.x - OX, z, yaw: w.yaw, phase: (w.phase ?? 0) * 2 * PI, speed: .5 } : null; }).filter(Boolean));

// ================================================================== the straggler and the captain (after the lapse of time): BODY S11's shove
// The straggler stands 1.6 m behind his place, a little turned away, looking about; the captain comes along behind the rank, stops behind him, and his
// right hand lands flat between the straggler's shoulder blades (cineGesture's spot `back` of the straggler: the fist on his back wherever it goes) on
// E.SHOVE; on that frame the straggler is driven forward, two stumbling steps into his place, and squares to the front.
const SX = STRAG.x, SZ = STRAG.z, SA = [SX + .15, SZ + 1.6], CA = [SA[0], SA[1] + .98];   // (round 02: .98 behind him, so the arm lands straight)
const strRoute = route([key(S.form - 1, SA[0], SA[1], { yaw: -.35 }), key(E.SHOVE, SA[0], SA[1]), key(E.SHOVE + .45, SX + .08, SZ + .5), key(E.SHOVE + .95, SX, SZ, NORTH), key(END + 1, SX, SZ)], { leg: straggler, accel: .08 });
const capRoute = route([key(S.form - 1, CA[0] - 2.6, CA[1] + .1, { yaw: -PI / 2 }), key(S.shove + .25, CA[0] - 2.6, CA[1] + .1), key(E.SHOVE - .55, CA[0], CA[1], NORTH), key(END + 1, CA[0], CA[1])], { leg: captain });
const pc = G.perform(captain), pst = G.perform(straggler);
const strHead = () => headOf(straggler);
const SHOVE_AT = { side: 'R', off: [.1, 0, 0] };   // (his right shoulder blade: the lens's side)
{ const tgt = { spot: 'back', of: straggler, ...SHOVE_AT, gap: 0 }, hand = { palm: 'fwd' };
  pc.add(E.SHOVE - 9 / FPS, { R: [{ f: 0, rest: true }, { f: 6, arm: [.1, -.12, .26], elbow: [.5, -1, -.3], ease: 'inout', bow: .04, hand }, { f: 9, ...tgt, ease: 'in', bow: 0, drag: 0, hand, max: .97 },
    { f: 13, ...tgt, drag: 0, hand, max: .97 }, { f: 17, arm: [.06, -.12, .6], elbow: 'down', ease: 'out', bow: 0, hand }, { f: 34, rest: true, ease: 'inout', bow: .06, poleLead: 2 }],
    body: [{ f: -2, v: {} }, { f: 6, v: { lean: -.02, twist: .1, look: strHead, lookAmt: .8 }, ease: 'inout' }, { f: 9, v: { lean: .1, twist: -.08, look: strHead, lookAmt: .8 }, ease: 'in' }, { f: 13, v: { lean: .12, twist: -.06 } },
      { f: 20, v: { lean: .05 }, ease: 'out' }, { f: 40, v: {}, ease: 'inout' }], marks: { hit: 9 }, frames: 40 }); }
// the answer on the hit frame (body-acting's answer to a blow from behind: the trunk thrown forward, the head back, the shoulders up), let go as he finds his feet
pst.add(E.SHOVE, { body: [{ f: 0, v: {} }, { f: 1, v: { lean: .15, spine: .05, headPitch: .1, shrugL: .07, shrugR: .07 }, ease: 'out' }, { f: 9, v: { lean: .08, headPitch: .03, shrugL: .04, shrugR: .04 }, ease: 'inout' }, { f: 24, v: {}, ease: 'inout' }], frames: 24 });
const idleStr = live(91, REST, .07), idleCap = live(93, A.addPose(REST, { lean: .02, headPitch: .03 }), .04);
function shoveAct(t) {
  for (const f of [straggler, captain]) show(f, POST(t)); if (!POST(t)) return;
  const ws = strRoute(t), ys = groundY(ws.x - OX, ws.z - OZ), wps = { x: ws.x, z: ws.z, yaw: ws.yaw, phase: ws.phase ?? 0, stride: ws.stride ?? 0, y: ys };
  const lost = 1 - smooth(E.SHOVE - .1, E.SHOVE, t), look = lost * .5 * Math.sin(1.4 * t + .6);
  act(straggler, wps, t, pst.pose(t, wps, A.addPose({ ...idleStr(t), y: ys }, { headYaw: look })));
  const wc = capRoute(t), yc = groundY(wc.x - OX, wc.z - OZ), wpc = { x: wc.x, z: wc.z, yaw: wc.yaw, phase: wc.phase ?? 0, stride: wc.stride ?? 0, y: yc };
  act(captain, wpc, t, pc.pose(t, wpc, { ...idleCap(t), y: yc }));
}
const shoveGap = () => { straggler.updateMatrixWorld(true); captain.updateMatrixWorld(true); const s = G.spot(straggler, 'back', { ...SHOVE_AT, by: captain }), c = new T.Box3().setFromObject(captain.fistR ?? captain.handR).getCenter(V()); return +c.distanceTo(s).toFixed(3); };   // (the fist's own middle: its mesh's centre)

// ================================================================== Zoltan on his black horse on the far bank, the reins in his left fist; he raises his right fist (cheer, no pumps)
const zPath = R.ridePath([[-9, ...W2(ZO[0] - ZF[0] * 5, ZO[1] - ZF[1] * 5)], [-3, ...W2(...ZO), { stop: true }], [END + 3, ...W2(...ZO), { stop: true }]], { groundAt: (x, z) => standY(x - OX, z - OZ), horse, yaw0: YAW_Z });
let tNow = 0;
const pz = G.perform(zoltan);
// (round 02) BODY S7's salute from the saddle: arm, fist and blade one upright line (A.reach, blade 'arm'), raised forward and up in 10 frames on the
// sword side; the shout with it (the face's beat and the take); it stays up to the clip's end (no fold on screen)
let SKY = null;
const SKY_BODY = { liftR: .05, shrugR: .06, spine: -.04, lean: -.03, headPitch: .1 };
function skyPose(t, q) {
  const k = smooth(E.FIST, E.FIST_UP, t); if (k <= 0) return q;
  SKY ??= A.reach(zoltan, q, { side: 'R', toward: [.1, 1, .12], extend: 1, blade: null, via: 'side' });   // (out through his sword side and up: through the front the blade crossed his face)
  return A.blendPose(q, A.addPose({ ...q, ...SKY }, SKY_BODY), k, zoltan);
}
const mount = R.createMount(horse, zoltan, q => { const { x, z, yaw, ...rest } = q, w = { x, z, yaw }; act(zoltan, w, tNow, skyPose(tNow, pz.pose(tNow, w, rest))); });
function zoltanAct(t) {
  tNow = t; mount.ride(zPath.at(t), { path: zPath, hands: 'left', extra: { armR: [.12, .24], elbowR: .3 } });
  turnBlade(zoltan, 'R', () => zoltan.handR.getWorldPosition(V()).sub(zoltan.foreR.getWorldPosition(V())), smooth(E.FIST + 3 / FPS, E.FIST_UP, t));   // (arm, fist and blade one upright line by the top)
}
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

// ================================================================== the drums (after the lapse of time): four drummers come out before the host and take their places, then play (cineDrum)
const DRUM = DRUM_AT.map(([x, z], i) => { const d = DR.makeDrum({ name: `drum${i}`, radius: .42, height: .5, head: .84, shell: '#3e5a36', hoop: '#22301e', stud: '#b89a4a', seed: 3 + i }); d.position.set(...at(x, BANK, z)); d.rotation.y = 0; scene.add(d); return d; });
scene.updateMatrixWorld(true);
const PLAYERS = DRUMMER.map((f, i) => DR.drummer(f, { drum: DRUM[i], strikes: DRUMS[i].strikes, seed: 11 + 5 * i, lift: [1.08, 1, .96, 1.04][i], y: BANK }));
const IN = DRUMMER.map((f, i) => { const m = PLAYERS[i].mark, t0 = S.drums + .3 + .35 * i, t1 = t0 + 2.5, [x0, z0] = W2(DRUM_AT[i][0] + .25, 21.0);   // (waiting just before the host's front rank)
  return { t0, t1, r: route([[S.form - 1, x0, z0, NORTH], [t0, x0, z0], [t1, m.x, m.z, { yaw: m.yaw ?? 0 }], [END + 1, m.x, m.z]], { leg: f }) }; });
const STICKS = { armL: [.12, -.08], armR: [.12, .08], elbowL: .45, elbowR: .45, wristL: [.6, 0, 0], wristR: [.6, 0, 0] };   // (round 02: the sticks held low before him, tips forward, as he walks)
const idleDr = DRUMMER.map((f, i) => { const l = live(101 + i, REST, .04); return t => ({ ...l(t), ...STICKS }); });
function drumsAct(t) {
  DRUM.forEach(d => { d.visible = POST(t); });
  DRUMMER.forEach((f, i) => {
    show(f, POST(t)); if (!POST(t)) return;
    const g = IN[i], settle = smooth(g.t1 - .1, g.t1 + .35, t);
    if (settle <= 0) { const w = g.r(t); act(f, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: BANK }, t, { ...idleDr[i](t), y: BANK }); }
    else { const { r, q } = PLAYERS[i].pose(t); const q2 = settle < 1 ? A.blendPose({ ...idleDr[i](t), footL: q.footL, footR: q.footR }, q, settle, f) : q; act(f, { ...r, phase: 0, stride: 0, y: BANK }, t, { ...q2, y: BANK }); }
    DR.drumAnswer(DRUM[i], DRUMS[i].strikes, t);
  });
}

// ================================================================== the hosts' copies: Chu's 225 (battle.js chuForming), its tail and its waiting host; Sorrel's line; the white water round the waders (I-1)
const TPL = await buildTemplates();
const hosts = createHosts(scene, TPL, { chu: 700, sorrel: 99 });
const wakes = createWakes(scene, { max: 240 });
const LAST = { chu: 0, sor: 0, walking: 0 };
// the lens of the shot at t, when it is built (a lazy lens being built poses the scene itself: then none)
const shotAt = t => { let n = SHOTS[0].name; for (const x of SHOTS) if (x.at <= t + 1e-6) n = x.name; return n; };
const LAZY = { bank: () => BANK_CAM, milo: () => MILO_CAM, fix: () => FIX_CAM, shove: () => SHOVE_CAM, fist: () => FIST_CAM, beat: () => BEAT_CAM };
function lensNow(t) { const n = shotAt(t), cam = n === 'form' ? formCam : n in LAZY ? LAZY[n]() : CAMS[n]; return cam ? cam(t)?.pos ?? null : null; }
// the bank: the copies that come nearer its lens than the middle one of the three at any time of the shot are left out for the whole shot (their painted
// faces read sharp beside the full figures; fewSharp: "those men are for the film to keep out of the frame for the shot")
let BANK_HIDE = null;
function bankHide() {
  if (BANK_HIDE) return BANK_HIDE; BANK_HIDE = new Set();
  for (let u = 0; u < S.milo; u += .2) {
    const c = BANK_CAM(u).pos, w = headRoutes[1](u), d = Math.hypot(w.x - c.x, w.z - c.z) + 1, cx = c.x - OX, cz = c.z - OZ;
    for (const e of RB.chuForming(rwOf(u), { hide: id => HEAD_SET.has(id) }).concat(RB.chuTail(rwOf(u)))) if (e.key && (e.x - cx) ** 2 + (e.z - cz) ** 2 < d * d) BANK_HIDE.add(e.key);
  }
  console.info('clip04 bank: copies kept out of the shot', BANK_HIDE.size);
  return BANK_HIDE;
}
function crowds(t) {
  const rw = rwOf(t), hide = POST(t) ? id => STRAG_SET.has(id) : id => HEAD_SET.has(id);
  const form = RB.chuForming(rw, { hide }); let sor = RB.sorrelLine(rw);
  let chu = form.concat(RB.chuTail(rw), RB.chuReserve(rw).map(e => ({ ...e, expr: 'grim' })));
  if (BANK_CAM && t < S.milo) { const H = bankHide(); chu = chu.filter(e => !H.has(e.key)); }
  const c = lensNow(t); if (c) { const cx = c.x - OX, cz = c.z - OZ, off = e => (e.x - cx) ** 2 + (e.z - cz) ** 2 > 1; chu = chu.filter(off); sor = sor.filter(off); }   // (crowd-shots' offLens)
  hosts.draw({ chuFoot: chu, sorFoot: sor }); LAST.chu = chu.length; LAST.sor = sor.length; LAST.walking = form.filter(e => (e.speed ?? 0) > .2 && e.z < -15.5).length;
  wakes.update(chu.filter(e => e.y < 3.5 && e.z > -14.4 && e.z < 13.6).map(e => ({ x: e.x, z: e.z, yaw: e.yaw, phase: e.phase, speed: e.speed ?? .5 })).concat(headWakes(t)));
}
function pose(name, t) { sorinAct(t); miloAct(t); headAct(t); shoveAct(t); zoltanAct(t); bearerAct(t); drumsAct(t); crowds(t); }

// ================================================================== faces (facial-acting: Milo practically weeping, Sorin gracious and prim, the lords stern; every man of Chu grim, A's GRIM)
const actors = { sorin, milo, zoltan, bearer, captain, straggler, ...Object.fromEntries(HEAD.map(f => [f.name, f])), ...Object.fromEntries(DRUMMER.map(f => [f.name, f])) };
const sorHead = () => headOf(sorin), bankN = P(-4, 5.5, -30), chuNow = () => P(-4, 5.4, -20), fordNow = () => P(-4, 3, 6);
// Milo near tears (FACE S4, despair: grief's brows and tears, the mouth open to speak, the head not bowed); his hurt after (grief, the eyes down, no bow)
const DESPAIR = { lidU: 0, lidL: .04, browY: .55, browTilt: -22, gazeY: 0, mouthOpen: .32, mouthW: 1.9, smile: -.85, tears: .7, headPitch: 0, headRoll: 0, stare: .5, tempo: 1.4, blinks: .8 };   // (round 02: the plea, eyes open and brows lifted)
const SORE = { lidU: .26, lidL: .06, browY: .3, browTilt: -22, gazeY: -.3, mouthOpen: .14, mouthW: 1.8, smile: -1, tears: .6, headPitch: 0, headRoll: 0, tempo: 1.8, blinks: 1.2 };   // (round 02: hurt, the lids up)
// Sorin gracious (a host greeting late guests): the brows up, a small closed smile; never a grin
const GRACIOUS = { lidU: 0, lidL: .02, browY: .55, browTilt: -4, smile: .35, mouthOpen: .04, mouthW: 1.4, headPitch: .04, headRoll: 0, stare: .3 };   // (round 02: the lids open)
const drumBeatsFace = DRUMMER.flatMap((f, i) => DR.drumFace(f.name, DRUMS[i].strikes, { base: WD.GRIM, look: () => P(-4, 5.5, -27) }).map(b => ({ ...b, amount: b.emotion === 'shout' ? .7 : .8 })));
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: { sorin: 'calm', milo: 'alarm', zoltan: 'contempt', bearer: WD.GRIM, captain: WD.GRIM, straggler: 'doubt', chu0: WD.GRIM, chu1: WD.GRIM, chu2: WD.GRIM,
    ...Object.fromEntries(DRUMMER.map(f => [f.name, WD.GRIM])) },
  beats: [
    { who: 'sorin', t: .2, emotion: 'calm', amount: .5, look: chuNow },
    { who: 'sorin', t: E.LINE_MILO + .3, emotion: 'doubt', amount: .35, look: () => headOf(milo) },
    { who: 'sorin', t: E.WAVE - .2, emotion: GRACIOUS, amount: .9, look: CHU_PT },
    { who: 'sorin', t: E.LINE_SO + 6.2, emotion: GRACIOUS, amount: 1, look: CHU_PT },
    { who: 'milo', t: .2, emotion: 'alarm', amount: .6, look: chuNow },
    { who: 'milo', t: E.LINE_MILO - .3, emotion: DESPAIR, amount: 1, look: sorHead },
    { who: 'milo', t: E.LINE_SO + .5, emotion: SORE, amount: .7, look: sorHead },
    { who: 'milo', t: E.LINE_SO + 6.0, emotion: SORE, amount: .85, look: chuNow },
    { who: 'zoltan', t: S.form, emotion: 'contempt', amount: .7, look: bankN },
    { who: 'zoltan', t: E.FIST + .08, emotion: 'shout', amount: .9, blink: false, look: bankN },
    { who: 'zoltan', t: E.FIST_UP + .9, emotion: 'contempt', amount: .6, look: bankN },
    { who: 'bearer', t: S.form, emotion: WD.GRIM, amount: .8, look: bankN },
    { who: 'chu0', t: .1, emotion: WD.GRIM, amount: .7, look: bankN }, { who: 'chu1', t: .1, emotion: WD.GRIM, amount: .65, blink: false, look: bankN }, { who: 'chu2', t: .1, emotion: WD.GRIM, amount: .7, blink: false, look: bankN },
    { who: 'chu1', t: .75, emotion: WD.GRIM, amount: .66, look: bankN }, { who: 'chu2', t: 1.4, emotion: WD.GRIM, amount: .7, look: bankN },
    { who: 'chu1', t: 3.15, emotion: 'doubt', amount: .45, look: null }, { who: 'chu1', t: E.BUMP + .03, emotion: 'surprise', amount: .6, look: null }, { who: 'chu1', t: E.BUMP + .9, emotion: WD.GRIM, amount: .7, look: bankN },
    { who: 'chu2', t: E.BUMP, emotion: 'pain', amount: .45, look: null }, { who: 'chu2', t: E.BUMP + .8, emotion: WD.GRIM, amount: .7, look: bankN },
    { who: 'chu0', t: 3.4, emotion: 'doubt', amount: .45, look: null }, { who: 'chu0', t: 6, emotion: WD.GRIM, amount: .7, look: bankN },
    { who: 'chu1', t: E.HELM - .2, emotion: WD.GRIM, amount: .75, look: bankN },
    { who: 'straggler', t: S.form, emotion: 'doubt', amount: .5, look: null }, { who: 'straggler', t: E.SHOVE + 1 / FPS, emotion: 'surprise', amount: .7, blink: false, look: null }, { who: 'straggler', t: E.SHOVE + 1.1, emotion: WD.GRIM, amount: .75, look: bankN },
    { who: 'captain', t: S.form, emotion: WD.GRIM, amount: .8, look: strHead }, { who: 'captain', t: E.SHOVE - .3, emotion: 'fury', amount: .5, look: strHead }, { who: 'captain', t: E.SHOVE + .9, emotion: WD.GRIM, amount: .85, look: strHead },
    ...drumBeatsFace,
  ],
  lines: [{ ...LINES[0], emotion: DESPAIR, amount: 1, after: SORE }, { ...LINES[1], emotion: GRACIOUS, amount: 1, after: GRACIOUS }] });
const NAMES = Object.keys(actors);
function applyFaces(t) {
  const on = NAMES.filter(n => actors[n].visible); for (const n of on) actors[n].updateMatrixWorld(true);
  face.apply(t, on, { headShare: .22 }); for (const n of on) if (actors[n].head) K.holdHead(actors[n].head); face.apply(t, on, { headShare: .22, eyesOnly: true });
}

const directors = { redwater: t => { pose('x', t); applyFaces(t); } };

// ================================================================== the lenses (a move on every frame, the few sharp, the big views stopped down)
const fixed = (pos, look, fov, rate = .01, from = 0) => pushIn(() => ({ pos, look, fov }), { from, rate });
const few = (cam, list, o = { behind: 6 }) => (t, k) => Camera.fewSharp(cam(t, k), list.map(f => (typeof f === 'function' ? f() : headOf(f))), o);
const v3 = p => (p.isVector3 ? p.clone() : V(...p));
function posedLens(t0, t, make) { directors.redwater(t0); scene.updateMatrixWorld(true); const L = make(); directors.redwater(t); return L; }
const frameLog = (name, fr) => console.info('clip04 lens', name, JSON.stringify({ pos: v3(fr.pos).toArray().map(v => +v.toFixed(2)), fov: +fr.fov.toFixed(1), fit: fr.fit }));
let MILO_CAM = null, FIST_CAM = null, BANK_CAM = null, FIX_CAM = null, SHOVE_CAM = null, BEAT_CAM = null;
// FACE S4 from the front (clip 3's lesson: the speaker's eyes and mouth seen): from his front left, Sorin at the picture's edge
function miloCam(t) {
  return posedLens(E.LINE_MILO + 1.5, t, () => { const fr = frameFor(milo, { size: 1.05, side: -35, height: 'chest', fov: 36, headroom: .12, x: .3 }); frameLog('milo', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .03, S.milo), [milo, sorin]); });
}
// DRUM S6 (round 02): from the sword side, low under him on his right front and looking up, the raised sword whole against the sky, the bearer and the
// banner past the horse's right flank; a push in. Only Zoltan and the bearer sharp: the host behind a soft band (the drummers are not in the list)
function fistCam(t) {
  return posedLens(E.FIST_UP + .4, t, () => {
    const bb = new T.Box3().setFromObject(BANNER), top = V((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2);
    const fr = frameFor(zoltan, { size: .8, side: 38, height: 'knee', fov: 36, headroom: .08, also: [handOf(zoltan, 'R').add(V(0, 1.1, 0)), top, headOf(bearer)] }); frameLog('fist', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .03, S.fist), [zoltan, bearer], { behind: 1 });   // (the host's copies behind him soft: their painted faces read at behind 2)
  });
}
// CROWD S11-S12 (round 02): the bump across the lens, 40 degrees off its line, from the bank top at the waist; the lens turns from the three coming up
// out of the water to the two as they meet. The copies behind soft
function bankCam(t) {
  return posedLens(E.BUMP, t, () => {
    const fr = frameFor(HEAD[1], { also: [headOf(HEAD[2])], side: 45, height: 'waist', fov: 40, size: .55 }); frameLog('bank', fr);
    const follow = u => { const w = headRoutes[1](u), lx = w.x - OX, lz = w.z - OZ; return V(w.x, groundY(lx, lz) + 1.1, w.z); };
    return few(u => ({ pos: v3(fr.pos), look: follow(u).lerp(v3(fr.look), smooth(2.4, 3.4, u)), fov: fr.fov }), HEAD, { behind: .8 });
  });
}
// the insert (round 02): on "Fix your helmets!" the middle one pushes his helmet straight, from his front right (the hand's side), chest up
function fixCam(t) {
  return posedLens(E.HELM + 13 / FPS, t, () => {
    const fr = frameFor(HEAD[1], { size: 1.6, side: 10, height: 'chest', fov: 34, headroom: .14, also: [handOf(HEAD[1], 'R')] }); frameLog('fix', fr);   // (nearly from the front: from his right the man beside him stood behind his head)
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .03, S.fix), [HEAD[1]], { behind: .8 });
  });
}
// BODY S11's lens (round 02): in profile from the captain's right, his shoving arm toward the lens, the two apart in the picture, the straggler's place inside
function shoveCam(t) {
  return posedLens(E.SHOVE + 1 / FPS, t, () => {
    const fr = frameFor(captain, { also: [headOf(straggler), G.spot(straggler, 'back', { ...SHOVE_AT, by: captain }), XZ([SX, SZ], groundY(SX, SZ) + 1.8)], side: 90, height: 'waist', fov: 36, size: .8 }); frameLog('shove', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .02, S.shove), [captain, straggler], { behind: 1.2 });
  });
}
// DRUM S1 (round 02): the lead drummer and his drum three-quarter front from his right, room over his head and his sticks for the push
function beatCam(t) {
  return posedLens(S.beat + 1.5, t, () => {
    const fr = frameFor(DRUMMER[0], { size: .95, side: 32, height: 'waist', fov: 34, headroom: .14, also: [DR.drumHead(DRUM[0]).C.clone()] }); frameLog('beat', fr);
    return few(fixed(v3(fr.pos), v3(fr.look), fr.fov, .015, S.beat), [DRUMMER[0], () => DR.drumHead(DRUM[0]).C.clone()], { behind: .6, soft: 2.5 });
  });
}
const RANK = (() => { const xs = [...SPOTS.values()].filter(e => e.key.startsWith('chuInf0:') && e.z < -26).map(e => e.x); return [Math.min(...xs) - .6, Math.max(...xs) + .6]; })();
// (round 02) CROWD S1 standArc as the test films it (crowdShotsFilm.js: passAndRise, deepLens, smearOf): BEHIND the middle block's back rank, 1.25 m from
// its heads (the backs of them), from its east half to its west end, then out over the water and up, looking back over the whole line to Sorrel's on the
// knoll; f/4 in the pass, f/9 after; the shutter smears the pass and the way out. (Past the straggler and the captain behind the rank's east end: the pass
// starts 2.6 m west of them, going west, and looks north-west, away from them.)
const ARC_IN = 1.0;   // (the shot opens 1 s into the arc: on its way out of the rank, the pass itself left out)
const standArc = Camera.passAndRise({ at: S.form - ARC_IN, rank: [[SX - 2.6, SZ], [RANK[0] + .4, SZ]], out: [0, 1], ground: BANK, centre: [-4, -26], wide: [[-14, 7, -8], [-11, 11, -1], [-7, 15, 6]], len: S.shove - S.form + ARC_IN, lookUp: 1.2, fov: [46, 42] });
const loc2w = c => ({ ...c, pos: V(c.pos.x + OX, c.pos.y, c.pos.z + OZ), look: V(c.look.x + OX, c.look.y, c.look.z + OZ) });
const FORM_FOCUS = P(-4, BANK + 1, -26);
const formCam = t => Camera.deepLens(loc2w(standArc(t)), FORM_FOCUS, t < standArc.pass[1] ? 4 : 9);
const FORM_SMEAR = smearOf(formCam, { from: S.form, to: standArc.smear[1], flow: .6 });
const CAMS = {
  // CROWD S11-S12: from the bank top before the few at the column's head, low, looking down at them coming up out of the river toward the lens; the lens
  // backing as they come, the look climbing with them; only the three sharp, the column behind them in the water soft
  bank: (t, k) => { BANK_CAM ??= bankCam(t); return BANK_CAM(t, k); },
  milo: (t, k) => { MILO_CAM ??= miloCam(t); return MILO_CAM(t, k); },
  // ARM G2: Sorin whole from in front a little to his left, Milo at his right; room over his head and to his left (the picture's right) for the hand
  wave: few(fixed(XZ(off(SO, -.9, 4.7), TOP + 1.3), XZ(off(MID, -.45, 0), TOP + 1.78), 38, .03, S.wave), [sorin, milo]),
  // what the rule tells: the three dressing into a line on the bank top, from in front, low; behind them the next ranks coming up out of the river and
  // walking off along the bank to their places
  helmet: few(fixed(P(-3.6, BANK + 1.75, -27.6), P(-4.25, BANK + 1.2, -20.4), 36, .03, S.helmet), HEAD, { behind: 1.4 }),
  // "Take your time, Chu! Fix your helmets!": the two, closer, from in front
  so2b: few(fixed(XZ(off(MID, -.25, 3.7), TOP + 1.35), XZ(off(MID, -.15, 0), TOP + 1.72), 36, .04, S.so2b), [sorin, milo]),
  fix: (t, k) => { FIX_CAM ??= fixCam(t); return FIX_CAM(t, k); },
  // CROWD S1 standArc (crowd-shots passAndRise): along the middle block's front rank at 1.25 m from the faces, then out and up over the whole line, the river
  // and the far bank's host behind it
  form: formCam,
  // BODY S11 (in profile as near as the faces allow: the test's lesson, "turned toward it, the two men were one heap"): from the gap between the middle block and the
  // east block, 60 degrees off their facing and a little above them: the straggler's face and the captain's over his shoulder three-quarter on, the arm along his right side
  shove: (t, k) => { SHOVE_CAM ??= shoveCam(t); return SHOVE_CAM(t, k); },
  // DRUM S5 (round 02: its lens and fov): from over the water 8 m before the drums, all four in the picture, the four coming out of the host's front to them; a truck along
  drums: few(truck(fixed(P(19.4, BANK + 1.15, 8.8), P(18.6, BANK + 1.6, 17.4), 42, 0, S.drums), { from: S.drums, across: -.3, pan: .4 }), DRUMMER, { behind: 3 }),
  fist: (t, k) => { FIST_CAM ??= fistCam(t); return FIST_CAM(t, k); },
  beat: (t, k) => { BEAT_CAM ??= beatCam(t); return BEAT_CAM(t, k); },
  // DRUM S7 (round 02): down the line from its west end, 2.4 m up and a metre further from the water than round 01 (the bank's water-side face out of the
  // picture), raking toward the host: all four drummers and their drums inside; the doubled beat runs away down the line, drum by drum
  double: few(truck(fixed(P(11.2, BANK + 2.3, 15.3), P(18.3, BANK + .6, 19.9), 38, .02, S.double), { from: S.double, across: .1 }), DRUMMER, { behind: 3 }),
  // the end: clip 3's end lens again (low behind the west half of Sorrel's back ranks, 8.6 degrees, due south): their backs along the picture's foot, Chu's
  // line now packed across its middle on this side of the water, its waiting host on the far bank over it; a push in and a crane down; f/16 at 34 m
  ratio: t => { const k = clamp((t - S.ratio) / 4.4), c = { pos: P(-21.6, 7.3 - .5 * k, -111.6 + 6 * k), look: P(-21.6, 3.68 + .1 * k, 25), fov: 8.6 - 1.1 * k }; return Camera.deepLens(c, 34, 16); },   // (round 02: a slow push in, 6 m and 13% of the fov, at an even rate)
};
const shots = SHOTS.map(shot => ({ ...shot, ...(shot.name === 'form' ? { smear: FORM_SMEAR } : {}), cam: (t, k) => { const NEAR = .2; if (stage.camera.near !== NEAR) { stage.camera.near = NEAR; stage.camera.updateProjectionMatrix(); } return CAMS[shot.name](t, k); } }));

// ---- the light: cinematic-look's natural, overcast (N2) on the grey winter table, each shot naming its subject
const SUBJ = { bank: HEAD, milo: [milo], wave: [sorin], helmet: [HEAD[1]], so2b: [sorin, milo], fix: [HEAD[1]], form: at(-2, BANK + 1.6, -21), shove: [captain, straggler], drums: DRUMMER, fist: [zoltan], beat: [DRUMMER[0]], double: DRUMMER, ratio: at(-4, BANK + 1.6, 27) };
const CLOSE = ['milo', 'helmet', 'fix', 'beat'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'overcast', subject: SUBJ[sh.name], close: CLOSE.includes(sh.name) } })));

for (const f of cast) f.visible = true;
compactCast(cast, { skipHidden: true });
const SOUND = makeSound();
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 404, ...MIX, ...opts });
await director.mount({ shots: litShots, light: () => field.light(), directors, soundtrack, wavBase64, overlay: () => {}, reset() {} });
Object.assign(window.pilot, { cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { pose, applyFaces, handOf, headOf, shoveGap, rwOf, marks: () => ({ so: SO, mi: MI, zo: ZO, be: BE, strag: STRAG, head: HEAD_SLOTS.map(s => s.id), drums: DRUM_AT, rank: RANK }), counts: () => ({ ...LAST }),
    stage, field, sorin, milo, zoltan, horse, bearer, captain, straggler, HEAD, DRUMMER, DRUM, PLAYERS, BANNER, ps, pm, pz, pc, RB, T, G } });
