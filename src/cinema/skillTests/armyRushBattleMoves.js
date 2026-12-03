// The lenses of the army-rush-battle skill test (film/guides/ARMY_RUSH_BATTLE.md), apart from the film's set and cast, so
// the same cameras are read by the film (armyRushBattleFilm.js, in a browser) and by film/guides/tests/ARMY_RUSH_BATTLE/
// study.mjs (no browser: where each lens stands against every man of the battle, shot by shot, before a page is loaded).
// Round 03: the Hammer and Anvil, filmed in the user's order (armyRushBattleStory.js). The high wides that read the
// pattern (the plan at t 0, the anvil locked with the archers over it, the hammer rounding the end of the raider line, the
// hammer in their rear with the anvil holding) are fixed lenses over the field; the rest travel with the battle's own
// fronts (cineArmyBattle's travelCam family) or stand where nobody walks into them (clearSpot), as the camera-shots kit
// frames a charge, a meeting and a fight.
import * as T from 'three';
import * as AB from '../cineArmyBattle.js';
import * as CS from '../cineCrowdShots.js';
import { whipIn, twoSharp, travelCam as besideTrack, fightWhip } from '../cineShots.js';
import { impactCam, fightTier } from '../cineCamera.js';
import * as R from '../cineRide.js';
import { CHASE } from './armyRushBattleChase.js';
import { T as ST, END_SHOT } from './armyRushBattleStory.js';
import { FIELD, PT, RD_INF, QI_CAV } from './armyRushBattlePlan.js';

/**
 * The hammer's two blows the lens comes close to (round 04, HORSE_RIDING act VIII): the cut from the saddle, the battle's first blade from a
 * saddle into a man of a raider block's rear rank inside the strike's shot (at least 8 frames into it, so the wind-up is seen), and a man
 * bowled over by a horse's shoulder in the next shot (the battle's first 'shove' at least 4 frames into it). -> { cut, bowl } blows.
 */
export const strikeBlows = B => { const end = id => { const ids = Object.keys(ST).filter(k => k !== 'end').sort((a, b) => ST[a] - ST[b]), k = ids.indexOf(id); return k < ids.length - 1 ? ST[ids[k + 1]] : ST.end; };
  const mounted = B.blows.filter(b => b.mounted).sort((p, q) => p.t - q.t), row = b => B.men[b.to].row;
  const cut = mounted.find(b => b.on === 'body' && row(b) >= 4 && b.t >= ST.strike + 8 / 30 && b.t < end('strike') - .1) ?? mounted.find(b => b.on === 'body' && b.t >= ST.strike);
  const bowl = mounted.find(b => b.on === 'shove' && b.t >= ST.strikeBowl + 4 / 30 && b.t < end('strikeBowl') - .3 && b.to !== cut?.to) ?? mounted.find(b => b.on === 'shove' && b.t > (cut?.t ?? 0));
  return { cut, bowl }; };
/**
 * The rider of the hammer pulled up to a rear among the broken raiders (round 04, critic 1's F9: HORSE_RIDING act II's stop and rear, act VIII's
 * held5): a rider of either troop riding at 5 m/s or more at the start of the rear's shot who strikes nobody from 0.3 s before it to its end (so the
 * battle's blows are all seen), the nearest such to the strike. His route: his own track to 0.3 s before the shot, then a hard stop on sliding
 * hinds (cineRide.ridePath's skid) in about half a second, the forelegs up 9 frames after he stands, held 16 and down 7.
 * -> { id, keys, skids, rears, stop: [x, z], fwd: [fx, fz] } | null
 */
/**
 * (round 07, Opus M1, Gemini R4) THE RIGHT BLOCK'S ROUT AS THE CROWD TEST DRAWS ONE (cineCrowdShots.fleeing, its S7): its living men from where the block
 * stood when it broke, each on his own heading (the body fans out), speed (5.6-6.4 m/s) and weave, a third looking back, a third with empty hands; the
 * battle's own flee routes kept the block's shape, a squad jogging away. -> { list(t) (the copies to draw), mass(t) -> { x, z, dir }, ids (Set) }
 */
export const routOf = (B, GY = 3) => { const unit = B.units.find(u => u.id === 'rdInf3'), dn = new Map(B.downs.map(d => [d.id, d.t])), from = PT.rout, to = [49, 89];
  const ids = new Set(B.men.filter(m => m.unit === 'rdInf3' && !((dn.get(m.id) ?? Infinity) < from + .5)).map(m => m.id));
  let x = 0, z = 0; for (const id of ids) { const w = B.where(id, from); x += w.x; z += w.z; } x /= ids.size || 1; z /= ids.size || 1;
  const d = [to[0] - x, to[1] - z], n = Math.hypot(...d) || 1, dir = [d[0] / n, d[1] / n], slots = unit.slots.filter(s => ids.has(s.id)), depth = Math.max(0, ...slots.map(s => s.back ?? 0));
  const U = { ...unit, facing: dir, slots }, atF = [x + dir[0] * depth / 2, z + dir[1] * depth / 2];
  const list = t => CS.fleeing(U, t, { from: from - 1, at: atF, fan: .6, speed: [5.6, 6.4], y: GY });   // (b1: from the break itself the body was still a clump in the shot's first second)
  const mass = t => { const l = list(t); let mx = 0, mz = 0; for (const f of l) { mx += f.x; mz += f.z; } return { x: mx / (l.length || 1), z: mz / (l.length || 1), dir }; };
  return { list, mass, ids, dir }; };
export const rearOf = B => { const end = id => { const ids = Object.keys(ST).filter(k => k !== 'end').sort((a, b) => ST[a] - ST[b]), k = ids.indexOf(id); return k < ids.length - 1 ? ST[ids[k + 1]] : ST.end; };
  if (ST.rear === undefined) return null; const t0 = ST.rear - .3, t1 = end('rear'), SB = strikeBlows(B), at = SB.cut ? B.where(SB.cut.to, SB.cut.t) : { x: 8, z: 20 };
  const c = B.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse').map(m => { for (let t = t0 - 1.4; t <= t1 + .2; t += .1) if (!B.horseOf(m.idx, t).ridden) return null; const h = B.horseOf(m.idx, t0); if (h.speed < 5 || B.blowsBy(m.idx).some(b => b.t > t0 - .3 && b.t < t1 + .3)) return null; return { m, h, d: Math.hypot(h.x - at.x, h.z - at.z) }; }).filter(Boolean).sort((p, q) => p.d - q.d)[0];
  if (!c) return null; const { m, h } = c, f = [-Math.sin(h.yaw), -Math.cos(h.yaw)], v = h.speed, run = v * .3, stopAt = t0 + .55, stand = [h.x + f[0] * run, h.z + f[1] * run];
  const keys = []; for (let t = t0 - 1.4; t < t0 - 1e-6; t += .2) { const w = B.horseOf(m.idx, t); keys.push([+t.toFixed(3), w.x, w.z]); }
  keys.push([+t0.toFixed(3), h.x, h.z], [+stopAt.toFixed(3), stand[0], stand[1], { stop: true }], [+(t1 + 1.2).toFixed(3), stand[0], stand[1]]);
  return { id: m.id, keys, skids: [[t0 + .05, stopAt]], rears: [{ at: stopAt + 3 / 30, up: 9, hold: 16, down: 7 }], stop: stand, fwd: f }; };
/** The raider who turns (IV): the man of the rear rank the hammer's first cut from the saddle will strike (strikeBlows): he hears the hooves, turns, and is cut down facing them. */
export const turnerOf = B => { const c = strikeBlows(B).cut; return c ? B.men[c.to].id : 'rdInf3:65'; };
/** A unit's rider at one end of a rank (end: 'right' | 'left' of the way it faces; row 0 is the front). */
export const endRider = (B, unit, { row = 0, end = 'right' } = {}) => { const ms = B.men.filter(m => m.unit === unit && m.row === row); ms.sort((a, b) => (end === 'right' ? b.right - a.right : a.right - b.right)); return ms[0]?.id; };
/** The middle of the hammer's horses as he turns: what he turns to face. */
export const ridersAt = B => { const ws = B.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse').map(m => B.horseOf(m.idx, ST.turn + .7)); return { x: ws.reduce((a, w) => a + w.x, 0) / ws.length, z: ws.reduce((a, w) => a + w.z, 0) / ws.length }; };

const PI = Math.PI, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const EAST = -PI / 2, WEST = PI / 2;
/** The measures of a mount of a size with the cast's rider (cineRide.mountMeasure): a lens is placed from these, never metres typed for one size. */
const MEASURES = new Map(); export const MEASURE = size => { if (!MEASURES.has(size)) MEASURES.set(size, R.mountMeasure(R.createRideHorse({ name: 'measure ' + size, size }))); return MEASURES.get(size); };
/** The chief: in the gap between the raiders' left and centre blocks, a little before them; he stands there through the battle. */
export const CM = { x: FIELD.chief[0], z: FIELD.chief[1] };
/**
 * Haldor's place: before the centre block for his order; as the anvil steps off he walks to the gap between the centre
 * and right blocks and stands at the start line, where a general watches his anvil go (route keys [t, x, z]).
 */
export const HALDOR_ROUTE = (() => { const [hx, hz] = FIELD.haldor; return [[0, hx, hz], [5.0, hx, hz], [8.2, hx - 1.5, 12.8], [30, hx - 1.5, 12.8], [42, 5.5, 12.8], [PT.end, 5.5, 12.8]]; })();   // (round 07, Gemini R13: while no lens sees him (15.4-43.1) he goes forward through his anvil to the field won, 6 m ahead of its line: at the end his cheering anvil stands behind him, a soft band, where round 06 had empty snow)
/** Where Haldor stands at t (no gait: the cameras' mark). */
export const haldorAt = t => { const r = AB.routeAt(HALDOR_ROUTE, t, { ease: .6 }); return { x: r.x, z: r.z }; };
/** The middle of the living men of some units at t. */
const midOf = (BATTLE, units, t) => { let x = 0, z = 0, n = 0; for (const u of units) for (const s of BATTLE.list(u, t)) { if (s.dead > .5) continue; x += s.x; z += s.z; n++; } return n ? [x / n, z / n] : [10, 0]; };

/** Every shot's lens by its id (armyRushBattleStory.js CUT), each t -> { pos, look, fov, roll }. */
export function createCams(BATTLE, { GY = 3, fights = null, joust = null, archersAt = null, impacts = null, turner = null, riders = null, warp = t => t, rideImpacts = {}, chase = null, strikeAt = null, archerAt = null, variant = {} } = {}) {   // (round 14: variant, the hold's lens choices by shot: { v16, v14 })
  // (the horse-archer's lenses follow the path he is ridden on (archerAt), not the battle's track: his run through the shot is laid straight,
  // and 2.7 m off the track the draw's lens lost him, hold b4)
  const AA = archerAt ?? (t => BATTLE.horseOf(CHASE.archer, t));
  const wrapCam = c => t => { const o = c(t); return { pos: v(o.pos[0], o.pos[1], o.pos[2]), look: v(o.look[0], o.look[1], o.look[2]), fov: o.fov, roll: o.roll ?? 0 }; };
  const endOf = id => { const ids = Object.keys(ST).filter(k => k !== 'end').sort((a, b) => ST[a] - ST[b]); const k = ids.indexOf(id); return k < ids.length - 1 ? ST[ids[k + 1]] : ST.end; };
  /** Before a leader standing at `mark(t)`: `d` m in front of him, `h` up, looking at his chest or face, pushing in at `rate` m/s from `from`. */
  const leaderCam = (mark, yaw, { d = 3.2, h = 1.2, up = 1.45, side = .35, fov = 34, rate = .25, from = 0, roll = 0 } = {}) => t => { const m = typeof mark === 'function' ? mark(t) : mark, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), k = Math.max(.9, d - rate * Math.max(0, t - from)); return { pos: v(m.x + fx * k + rx * side, GY + h, m.z + fz * k + rz * side), look: v(m.x, GY + up, m.z), fov, roll }; };
  /** A lens on a place in the melee, where nobody comes near it over [from, to]: found by clearSpot round `look`, `h` up, pushing in at `push` m/s. */
  const clearCam = (look, from, to, { dists = [3.6, 4.6, 6], prefer = null, spread = 180, h = .8, up = 1.15, fov = 38, push = .2, roll = .03, sight = null } = {}) => {
    const s = AB.clearSpot(BATTLE, { look, from, to, dists, prefer, spread, sight });
    const u = [look[0] - s.pos[0], look[1] - s.pos[1]], n = Math.hypot(...u) || 1;
    const cam = t => { const k = Math.min(push * (t - from), Math.max(0, s.clear - 1.6)); return { pos: v(s.pos[0] + u[0] / n * k, GY + h, s.pos[1] + u[1] / n * k), look: v(look[0], GY + up, look[1]), fov, roll }; };
    cam.spot = s; return cam;
  };
  // a pair the battle has fighting near a place at a time (its middle and its line)
  const pairAt = (t, near = [0, 0], skip = []) => { let best = null; for (const p of BATTLE.fighting(t)) { if (skip.includes(p.id) || BATTLE.men[p.a].kind === 'horse') continue; const a = BATTLE.where(p.a, t), b = BATTLE.where(p.b, t), d = Math.hypot((a.x + b.x) / 2 - near[0], (a.z + b.z) / 2 - near[1]); if (!best || d < best.d) best = { d, p, mid: [(a.x + b.x) / 2, (a.z + b.z) / 2] }; } return best; };
  const pairCam = (from, to, near, o = {}) => { const P = pairAt(from + .6, near) ?? { mid: near }; const c = clearCam(P.mid, from, to, { ...o, sight: { skip: P.p ? [P.p.a, P.p.b] : [] } }); c.pair = P.p ?? null; return c; };
  /** A fixed high wide over the field that eases from one place to another over its shot (the pattern read from above). */
  // (round 05, critic 2's R5; the user's rule of 21:00 and CAMERA_SHOTS 20: a wide of many is short and keeps turning: each high wide orbits its look at
  // 15 degrees a second, the way alternating, as well as craning in; round 04's turned 1-2 degrees in all)
  let wideTurn = 1; const highWide = (id, a, b, la, lb, { fov = 46, turn = 15 } = {}) => { const dir = (wideTurn = -wideTurn); return t => { const k = smooth(ST[id], endOf(id), t), L = [lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)], P = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], ang = dir * turn * Math.PI / 180 * (t - ST[id]), dx = P[0] - L[0], dz = P[2] - L[2], c = Math.cos(ang), s_ = Math.sin(ang); return { pos: v(L[0] + dx * c - dz * s_, GY + P[1], L[2] + dx * s_ + dz * c), look: v(L[0], GY + L[1], L[2]), fov, roll: 0 }; }; };

  // the riders each lens is built on (endRider: the open end of a troop's front rank), the measures of the mounts it frames, and where the troops meet
  const LEAD = { ride: endRider(BATTLE, 'qiCav2'), charge: endRider(BATTLE, 'qiCav2'), wheel: endRider(BATTLE, 'qiCav2') };
  const QM = MEASURE(1.42), RM = MEASURE(1.22);
  const MEET = (AB.firstContact(BATTLE, 'qiCav1', 'rdCav')?.at ?? [8.6, 69.6]), CROSS = (() => { const t = PT.cavMeet, a = BATTLE.horseOf(endRider(BATTLE, 'qiCav1'), t), a2 = BATTLE.horseOf(endRider(BATTLE, 'qiCav1'), t - .4), b = BATTLE.horseOf(endRider(BATTLE, 'rdCav'), t), b2 = BATTLE.horseOf(endRider(BATTLE, 'rdCav'), t - .4);
    const ua = [a.x - a2.x, a.z - a2.z], ub = [b.x - b2.x, b.z - b2.z], na = Math.hypot(...ua) || 1, nb = Math.hypot(...ub) || 1, d = [ua[0] / na - ub[0] / nb, ua[1] / na - ub[1] / nb];   // (the lens looks square to a - b: the two cross its frame in opposite ways)
    return Math.atan2(-d[0], d[1]) * 180 / PI; })();
  const CAMS = {
    // I: the plan, from high behind Qi's left: the anvil's three blocks and the archers in the middle, the hammer on the right, the raider line
    // and their horse beyond (the camera-shots aerial: about 40 degrees down, the armies two colours)
    plan: highWide('plan', [-112, 58, -22], [-104, 54, -16], [8, 0, 20], [8, 0, 20], { fov: 48 }),
    // (round 06, Opus M7 and Gemini F10, CAMERA_SHOTS 11: the raised sword whole inside the picture: from 4.3 m, a lens of 40 degrees looking up at 2.1 m,
    // its top edge 3.7 m up over him; round 05's 3.4 m and 32 degrees cut it off at the hilt. The host behind him is soft (the film's fewSharp))
    haldor: leaderCam(haldorAt, EAST, { d: 4.3, h: 1.2, up: 2.1, side: .4, fov: 40, rate: .3, from: ST.haldor, roll: .05 }),
    chief: leaderCam(CM, WEST, { d: 3.9, h: 1.25, up: 2.05, side: -.3, fov: 40, rate: -.25, from: ST.chief, roll: .04 }),
    // the anvil stands to the order (round 06, Opus M7, crowd test case A's switch, S6's lens): Haldor at the lens as he runs along his line, from
    // ahead of him on his open side (east), giving ground slower than he comes; the anvil a soft band behind him (round 05: 0.35 m up along the
    // front, 8-10 of its files readable and Haldor small from behind)
    stepOff: besideTrack(haldorAt, { side: -1, dist: 2.4, height: 1.05, lookUp: 1.6, ahead: 4.4, gain: -1.4, aim: 1, lookAhead: .4, fov: 38, tilt: 6, from: ST.stepOff, ground: GY }),
    // II: the hammer at a walk up the right flank, low beside it on its open side (the troop's own side away from the foot)
    // (on the troop's right, the open flank: its left is the other troop and the champion)
    // (round 05: the hammer walks up the flank out of every lens (critic 2's R1: no host walking in its own shot); this shot is the archers making ready for
    // their first volley, ARCHERY III's rank, each at his own moment: low in front of their unit's corner, travelling along it, looking up their line)
    cavGo: (() => { const [ax, az] = FIELD.qiArch2; return t => { const s = t - ST.cavGo; return { pos: v(ax + 6.5 + .5 * s, GY + .55, az - 5.5 + .7 * s), look: v(ax - 1, GY + 1.45, az + 1.5), fov: 38, roll: .04 }; }; })(),
    // at the same time: behind the right archer block as it looses its first volley over the anvil (the arcs climb out of the frame's top)
    // (round 05, critic 2's U3 and U5, ARCHERY III: the first volley flies past the lens: beside its flight between the archers and the anvil, at the arrows'
    // height (they fly flat, 1.5-2.2 m up, through the gap between the anvil's blocks), the archers' rank at the left of the frame; from below the archers it
    // saw only their backs, c1's frames)
    // (round 06, B2 and ARCHERY S4's sky: the volleys are lobbed now (1.6-1.8 s, 4-5.5 m up). Low by the south end of the right block's front row,
    // looking north along it and up: the two archers at the end loose up past the frame's top, the arcs climb into the sky to the right; the rank
    // beyond them is soft or left out (the film's few and keep-out))
    volley1: (() => { const [ax, az] = FIELD.qiArch2; return t => { const s = t - ST.volley1; return { pos: v(ax + 3.4 + .3 * s, GY + .6, az + 9.6 - .25 * s), look: v(ax + 2.2 + .9 * s, GY + 3.4 + .8 * s, az - 4), fov: 46, roll: -.07 }; }; })(),
    rdCav: null,   // (round 05: the first volley's landing, below: clearCam needs the shot's times)
    // at the same time: the anvil holds, boards up (round 06, Gemini F4/F2, Opus M2: a lens that travels along the right block's front at 0.9 m/s, 4.2 m
    // out at a man's chest, looking back at it a quarter off square; three men of its front rank its few, all three sharp; the ranks behind them soft or
    // left out. Round 05's alongFront stood still with the front it followed, its nearest man soft)
    anvilAdv: (() => { const [ax, az] = FIELD.qiInf3; return t => { const s = t - ST.anvilAdv; return { pos: v(ax + 4.2, GY + 1.0, az - 4.6 + .9 * s), look: v(ax - .4, GY + 1.4, az - 4.6 + .9 * s), fov: 34, roll: .04 }; }; })(),
    // ROUND 04 (critic 1, F4): the cavalry's lenses are the horse-riding test's for the same moments (horseRidingMoves.js cams), placed from the
    // measures of the mounts they frame (cineRide.mountMeasure: QM for a Qi rider on his 1.42, RM for a raider on his 1.22), on the battle's own
    // tracks: beside a gait travelling with it (section 8), the charge seen from ahead of the troop (act V ahead4), a long lens from behind one
    // champion (act VI closing6), the other's face from ahead (face6), over the striker's shoulder at the blow (pass6, impactCam), low at the fall
    // (fall6), a still lens at a horse's knee as the troops pass through each other (act VII clash7), beside the horse-archer as he draws
    // (act IV draw3), beside the man he shoots (struck4), low where he lies (down4), outside the wheel (act V wheel4), past the rider's sword
    // shoulder at the man he cuts down (act VIII cut5), and low at the man bowled over (bowl8).
    // beside the hammer at its walk: 8 m off its open (south) side, a little over a metre up, every hoof over the ground line (HORSE_RIDING section 8)
    // (round 05: the Qi champion rides out at a canter, beside him, travelling; the hammer behind walks out of the lens)
    // (round 09, Opus B1, Gemini B4: HORSE_RIDING S9's 'ahead' (as "the hammer charges" is filmed): the lens travels ahead of him on his rein side at his chest's
    // height, looking back at him on a long lens, so the host he rode out of is a soft band behind him and the low sun lights his face; his sword is on the far side.
    // Round 08's lens beside him looked up at him against the sky, his blade across his face)
    cavRide: besideTrack(t => (joust?.paths?.q ? joust.paths.q.sample(t) : BATTLE.horseOf(LEAD.ride, t)), { side: -1, dist: 2.4, height: .64 * QM.head, lookUp: .56 * QM.head, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: GY, from: ST.cavRide }),
    // the charge (act II `charge`): travelling with the open end of the troop's front rank, 2.45 of his heights ahead and half of one to his outside, low:
    // he fills half the frame and the troop gallops beside him (from act V's ahead4, 12 m off, the riders were a quarter of the frame: hold b1's frames)
    cavLens: t => { const s = BATTLE.horseOf(LEAD.charge, t), k = t - ST.cavLens, w = BATTLE.horseOf(LEAD.charge, t + .4), a = BATTLE.horseOf(LEAD.charge, t - .4), d = Math.hypot(w.x - a.x, w.z - a.z) || 1, fx = (w.x - a.x) / d, fz = (w.z - a.z) / d, rx = -fz, rz = fx, hY = QM.head;
      const P14 = variant.v14 === '0' ? [3.05, .72, 45] : variant.v14 === '2' ? [3.05, 1.05, 45] : [3.3, 1.0, 46];   // (round 14, Gemini M5, Opus m3: back 0.25 of his heights and looking 0.28 further along the rank: the fifth horse's head was cut by the right edge; the look moved, not only the fov)
      return { pos: v(s.x + fx * (P14[0] - .35 * k) * hY + rx * .22 * hY, GY + .23 * hY, s.z + fz * (P14[0] - .35 * k) * hY + rz * .22 * hY), look: v(s.x - rx * P14[1] * hY, GY + .48 * hY, s.z - rz * P14[1] * hY), fov: P14[2], roll: 0 }; },   // (round 12, Gemini M3: the fifth horse's muzzle still cut by the right edge)   // (round 10, Gemini B4: wider and back again: the fifth rider was still cut by the right edge)   // (round 09, Gemini B4: 0.3 heights farther, wider and turned a little toward the troop: the fifth rider was cut off at the right edge)
    // the troops through each other (act VII clash7): a still lens at a horse's knee, outside the crossing, square to the way the two troops cross
    // (their headings' difference), clear of every horse over the shot (clearSpot), the riders passing across the frame both ways
    // (16-22 m off on a long lens: at 11-15 m the raider troop passed 3.5 m from the lens and filled it with horses' flanks, hold b1's frames)
    // the troops through each other (round 06, Opus M1, the crowd test's case B, S4): the one big view of the two troops closing and passing through
    // each other, the two lines of foot closing beyond them: high over the open south end of the field, turning 22 degrees across it on every frame,
    // nobody readable (deepLens). Round 05's still lens at a horse's knee showed a ribbon of twelve readable riders. The cut on action to the grass is
    // the next shot (their horse breaks, the horse-archers on its flank)
    ridersAfter: (() => { const C = MEET, w = CS.turningWide({ at: ST.ridersAfter, len: endOf('ridersAfter') - ST.ridersAfter, centre: [C[0] - 6, GY, C[1] - 14], az: [-34, -12], r: [80, 74], h: [31, 27], drift: [0, -5], fov: 42, roll: [-2, 1.5] }); return Object.assign(t => CS.deepLens(w(t), v(C[0], GY + 1, C[1])), { spot: { pos: [C[0], C[1]], clear: 99, big: true } }); })(),
    // their horse breaks: travelling behind the horse-archers' outside (west) flank, beyond the outermost of them, looking ahead along the flank and
    // across it to the raiders they gallop beside (from ahead of them it framed the archers coming on and none of the raiders)
    driven: variant.v16 === '0' ? besideTrack(AA, { side: 1, dist: 6.5, height: 1.45, lookUp: .55 * QM.head, fov: 40, ahead: 1.1 * QM.length, gain: 0, aim: 1, ground: GY, from: ST.driven }) :   // (round 13: two backs riding away, round 12)
      // (round 14, Opus M4, Gemini M4: round 13's lens ahead of him looking back had one rider alone on open snow, the raiders out of the picture and the near escort's head cut
      // by the top. HORSE_RIDING section 8's lens beside a gait, travelling: abeam on his right (the side away from the raiders, which ride 9-18 m to his left and 11-25 m ahead),
      // a rider's chest high, looking forward-left across him: his face and his whole horse, the horse-archer beyond him, and the raider horse breaking ahead of them, soft beyond)
      (t => { const sm = q => { let x = 0, z = 0; for (const d of [-.3, -.15, 0, .15, .3]) { const p = AA(q + d); x += p.x / 5; z += p.z / 5; } return { x, z }; }, a = sm(t - .2), b = sm(t + .2), p = sm(t), dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, fx = dx / n, fz = dz / n, rx = -fz, rz = fx, k = t - ST.driven;
        const side = +(variant.d16 ?? 7.5), ah = +(variant.a16 ?? 5),   /* (round 15, Opus m2, Gemini M2: 2.4 m further ahead: his face three-quarter, not profile) */   /* (h1: at 6.6 m the escort behind him filled the left edge, his head cut by the top) */ la = +(variant.la16 ?? 4.2), ll = +(variant.ll16 ?? 1.8), fv = +(variant.f16 ?? 50);
        return { pos: v(p.x + fx * (ah + .5 * k) + rx * side, GY + 1.3, p.z + fz * (ah + .5 * k) + rz * side), look: v(p.x + fx * la - rx * ll, GY + 1.75, p.z + fz * la - rz * ll), fov: fv, roll: .02 }; }),
    // drawn over the gallop (act IV draw3): beside him on his outside, a little ahead, at his eyes' height less a little: the raiders beyond him
    // (round 09, Opus B1: HORSE_RIDING S7 as the test frames it: abeam at 7 m, the horse whole from its hooves to his bow, the raiders he rides beside beyond him;
    // round 08's lens 2.7 m off at his eyes looked up at him alone against the sky, his horse below the frame)
    // (round 12, Opus M3, Gemini B3: HORSE_RIDING S7's draw3 by its numbers, on his bow side (the raiders he shoots at are there, behind the lens): round 11's S9 ahead4 put his
    // escort 2 m nearer the lens than him and foreshortened the bow over his face)
    chaseDraw: besideTrack(AA, { side: -1, dist: .9, height: QM.eyes - (variant.v17 === '0' ? .8 : .35), lookUp: QM.eyes - (variant.v17 === '0' ? .4 : .3), fov: 36, ahead: 4.8, aim: 1, gain: 0, ground: GY, from: ST.chaseDraw }),   // (round 14, Opus m2, Gemini M4: 0.45 m higher, looking a little down onto his face over his bow hand: from below, the limb and the fists crossed his mouth and nose; HORSE_RIDING S7's draw3 has the face clear above the string hand)   // (b2: at 2.3 m to his bow side the arrow aimed at the lens (his mark is 36-47 degrees to his left): 0.9 m, so it points 30 degrees past the lens, as draw3's at its mark)
    chaseDraw12: null,
    chaseDraw11: t => { const s = AA(t), a = AA(t - .2), b = AA(t + .2), dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, fx = dx / n, fz = dz / n, rx = -fz, rz = fx, k = t - ST.chaseDraw, Lb = QM.length ?? 2.6, A = (3.94 - .37 * k) * Lb;   /* (round 11: at 2.7 lengths, ahead of him and to his right, his escorts were in front of him and kept out: he rode alone; at 3.94 to his bow side the escort on that side rides beside him) */   // (round 11, Opus B1: HORSE_RIDING S9's ahead4, by its numbers: 3.94 -> 3.57 lengths ahead, 0.54 of one to the side (his bow side), a third of a mount's height up, looking 1.04 lengths behind him)
      return { pos: v(s.x + fx * A - rx * .54 * Lb, GY + .33 * (QM.top ?? QM.head * 1.1), s.z + fz * A - rz * .54 * Lb), look: v(s.x - fx * 1.04 * Lb, GY + .52 * QM.head, s.z - fz * 1.04 * Lb), fov: 44, roll: 0 }; },   // (round 10, Gemini M4: 20 degrees ahead of abeam, as HORSE_RIDING S7's draw3 leads him: square abeam his face was behind his bow hand)
    // shot from his horse (act IV struck4): beside the man struck, on the side the arrow comes from, travelling with his horse
    chaseHit: impactCam(besideTrack(t => BATTLE.horseOf(CHASE.victim, t), { side: 1, dist: 1.23 * RM.head, height: RM.chest - .65, lookUp: RM.chest - .25, fov: 40, ahead: 1.48 * RM.head, gain: 0, aim: 1, ground: GY, from: ST.chaseHit }), rideImpacts.chase ?? []),
    // III: the anvil locked, from high behind Qi's left: the three fronts together, the archers behind shooting over them (arcs in the air)
    // (round 08, Opus M5, Gemini B4: never a big view of two hosts pressed front to front. ARCHERY S4's sky instead: low behind the right block's corner, tipped
    // up at the third volley going over the anvil, the helmets of its rear ranks soft along the bottom of the frame; the lens drifts and tilts down with the arrows)
    anvilWide: Object.assign(t => { const k = t - ST.anvilWide; return { pos: v(-13.5 + .9 * k, GY + .85, -14.6 - .35 * k), look: v(-1 + 1.5 * k, GY + 9.5 - 2.6 * k, -23), fov: 50, roll: .07 - .03 * k, lens: { fstop: 1.4, focus: v(-4, GY + 7, -21) } }; }, { big: true }),   // (b4: at f/8 the helmets along the bottom read, 43 men: focused up on the arrows, they are a soft band)   // (b3: toward the south-east the low sun filled the frame: the north block, under the left archers' volley, the sun behind the lens)
    // on the snow (fight-reference 9:55.90-9:57.97): the lens at knee height 24 m out on the open left wing (north of the two bands), the anvil's
    // blocks a thin band beyond them; it travels with the runners and closes, and in its last 7 frames it goes past the back of the first
    // fight's Qi man as he makes for his raider (the runner who wipes the lens, 9:57.87-9:57.97)
    // (round 07, Opus M5, Gemini R9: the lens travels with the first pair, north-west of them at knee height, so their board and the kick land in the middle
    // third and the lines beyond them are a far soft band; it ends going past the back of F1's Qi man, the runner who wipes it. Round 06's looked at a fixed
    // point far ahead and the pair met half out of the frame's left edge)
    footMeet: (() => { const end = endOf('footMeet'), wipe = end - 7 / 30, runner = 'qiSkirm:1';
      const pm = t => { let x = 0, z = 0; for (const s of [-.3, 0, .3]) { const a = BATTLE.where('qiSkirm:0', t + s), b = BATTLE.where('rdSkirm:4', t + s); x += (a.x + b.x) / 6; z += (a.z + b.z) / 6; } return [x, z]; };
      return t => { const m = pm(Math.min(t, wipe)), k = t - ST.footMeet, w = BATTLE.where(runner, Math.min(t, end)), past = smooth(wipe, end, t);
        const pos = v(lerp(m[0] - 5.2 + .45 * k, w.x - 1.2, past), GY + lerp(.6, 1.1, past), lerp(m[1] - 7.6 + .35 * k, w.z - 1.1, past)), look = v(lerp(m[0] + .4, w.x + 6, past), GY + 1.2, lerp(m[1] + 1.0, w.z + 4, past));
        return { pos, look, fov: lerp(36, 46, past), roll: .02 }; }; })(),
    // IV: the hammer rounds the end of the raider line, from high behind Qi's right: the anvil holding along the left of the frame, the troops
    // coming round the right block's end behind it
    round: highWide('round', [-24, 32, 82], [-20, 30, 78], [14, 0, 24], [14, 0, 22], { fov: 46 }),
    // the hammer in their rear with the anvil holding, from high behind the raiders' right
    strikeWide: ST.strikeWide === undefined ? null : highWide('strikeWide', [52, 30, 58], [48, 28, 55], [4, 0, 8], [4, 0, 8], { fov: 46 }),
    // the raider blocks break: from behind the Qi line, the lens on the middle of the raiders still on their feet as they turn and run
    // the raider blocks break: from high over their rear, the men running for the back corners, the anvil and the hammer standing on the field
    // the raider blocks break (round 06, Opus M1 and Gemini F4, the crowd test's case C, S7): over the right block's rout from behind (the side the hammer
    // and the anvil are on) and above, gaining on it from the first frame: the nearest heads slide out under the lens, the rout spreads ahead toward the
    // far corner; nobody readable. Round 05's drifted at 0.8 m/s from 14 m up
    // the raider blocks break (round 07, Opus M1, Gemini R4, the crowd test's S7 as its code calls it): over the right block's rout drawn by CS.fleeing (the
    // film draws routOf's list in this shot), from behind and above, high enough that no head is read, gaining on it; round 06 framed the rearmost dozen of
    // the battle's own routes, a clump jogging as one, and opened on readable riders under the lens
    rout: (() => { const RO = routOf(BATTLE, GY);
      // (round 10, Opus M4: CROWD_SHOTS S7 as its test calls it, gaining from the first frame and high enough that no head reads (round 09: about 25 heads at 42-48 px of 1080);
      // the hammer's riders who ride the rout down are under the lens, overtaking (the film's PURSUE))
      const o = CS.overTheMass(RO.mass, { at: ST.rout, len: endOf('rout') - ST.rout, back: [27, 9], up: [21, 17], side: [-10, -5], ahead: [8, 12], lookY: [1, 1.2], fov: 46, roll: [5, -3], ground: GY });   // (b1: looking 26-32 m ahead it passed the rout and held on empty snow)
      // (round 09, Opus m2, Gemini B3: 3.5 m higher and 2 m further back: about ten of the rout were read at 27 px of 720 under the lens)
      return Object.assign(t => { const m = RO.mass(t); return CS.deepLens(o(t), v(m.x + m.dir[0] * 10, GY + 1, m.z + m.dir[1] * 10), 7); }, { big: true, rout: RO }); })(),
    wide: t => { const s = t - ST.wide; return { pos: v(-20 + 2.2 * s, GY + 1.6 + .5 * s, 54 - .8 * s), look: v(6 + .6 * s, GY + 1.2, 12), fov: 40, roll: 0 }; },   // (travelling and craning up as it turns: it panned at 0.4 m/s over the standing line, the user's rule of 21:00)
  };
  // II: the joust (on full mounts, HORSE_RIDING act VI): beside the pass at a rider's height on the open side (north, away from the troops), then
  // the raider on the snow where he came down, his horse running on
  // II: the champions (HORSE_RIDING act VI, its lenses; on the joust's full mounts' paths, read at the scene's clock through the blow's hitStop)
  if (joust?.paths) {
    const PQ = joust.paths.q, PR = joust.paths.r, TC = joust.t, A0 = PQ.sample(TC), D0 = PR.sample(TC), fx = -Math.sin(A0.yaw), fz = -Math.cos(A0.yaw), rx = -fz, rz = fx;
    const lane = (D0.x - A0.x) * rx + (D0.z - A0.z) * rz, hY = QM.head, u = (t, id) => t - ST[id];
    // closing6: a long lens (21 to 17.5 degrees) from behind the Qi champion, 4.5 of his heights back and one up, on his sword side: his back large, the other small ahead and growing
    // (from his other side, mirrored: on his sword side the lens stood among the left troop's riders, 2.1 m from one; the study's lens check)
    // (round 10, Opus B1 and Gemini B4, the second round on the meeting, so a change of method: round 09's lens stood behind the Qi champion and looked east down the
    // empty lane, a back in a haze. Now closing6 is filmed from behind the RAIDER champion, over his left (south) shoulder, looking west: the Qi champion gallops at the
    // lens, lit from the front by the low sun behind it, and the hammer he rode out of (its first troop) stands as a soft band behind HIM on the frame's left; the
    // raider's back large and soft in the right of the frame. The shot's haze is pushed back (the film's LOOK_EXTRA): a long lens over 40 m of air washed it out)
    // (round 11, Opus M4, the third round on the meeting: HORSE_RIDING S10's closing6 by its own numbers, from behind the raider champion: 4.5 of his heights behind where he
    // is at the shot's first frame, 1.48 of them to his right, beyond the Qi champion's lane, at his head's height falling 0.13 of it; looking at the place of the blow 0.68
    // of them to his left; 21 -> 17.5 degrees. Both champions in the middle third and both in the few (the film): round 10's lens on the Qi champion alone, 1.15 heads to his
    // left, left the raider a soft column at the frame's right edge)
    { const r0 = PR.sample(ST.cavMeet), g0x = -Math.sin(r0.yaw), g0z = -Math.cos(r0.yaw), s0x = -g0z, s0z = g0x, hR = RM.head, MEETX = (A0.x + D0.x) / 2, MEETZ = (A0.z + D0.z) / 2, sd = Math.sign((A0.x - D0.x) * s0x + (A0.z - D0.z) * s0z) || 1;
      CAMS.cavMeet = t => { const k = u(t, 'cavMeet'); return { pos: v(r0.x - g0x * 4.5 * hR + s0x * sd * 1.48 * hR, GY + (1.03 - .13 * k) * hR, r0.z - g0z * 4.5 * hR + s0z * sd * 1.48 * hR), look: v(MEETX - s0x * sd * .68 * hR, GY + .48 * hR, MEETZ - s0z * sd * .68 * hR), fov: lerp(21, 17.5, k), roll: 0 }; }; }
    // face6: the raider's face from ahead, 2.5 of his heights off at a quarter of one, travelling with him: his board comes up
    // (round 10, Opus B1: his face from the sun's side, 35 degrees off his line on his left (south), low, travelling with him: the low sun from the south-east lights the
    // side of his face the lens sees, and his own foot (the right raider block) stands as a soft band behind him; round 09's lens 11 degrees off his line saw a face in
    // the shade of the sun behind him, alone on the snow)
    // (round 11, Opus M4: face6's own lens: ahead of him within 25 degrees of his line (22, on the sun's side), low, 2.52 -> 2.13 of his heights off as the test's, in his own mount's heights;
    // round 10's 50 degrees showed the hood's side)
    CAMS.joustFace = t => { const r = PR.sample(warp(t)), k = u(t, 'joustFace'), gx = -Math.sin(r.yaw), gz = -Math.cos(r.yaw), sx = -gz, sz = gx, D = (2.52 - .39 * k / .6) * RM.head, ca = Math.cos(22 * PI / 180), sa = Math.sin(22 * PI / 180); return { pos: v(r.x + gx * D * ca - sx * D * sa, GY + .3 * RM.head, r.z + gz * D * ca - sz * D * sa), look: v(r.x, GY + .6 * RM.head, r.z), fov: 36, roll: 0 }; };   // (b1: at 35 degrees his foot was out of the frame's left, and he stood before trees alone; at 50 the right raider block is behind him)
    // pass6: over the striker's shoulder at the blow, kicked by it (impactCam)
    // pass6 (round 07, Opus M4, CAMERA_SHOTS: "film it from the side the blade points to", behind the striker and about 40 degrees off the line of the pass,
    // so the blade crosses the board's face between the two; round 06's lens at his sword shoulder, his back and arm over the blow, is the guide's BEFORE)
    // (round 11, Opus M2: HORSE_RIDING S10's pass6 by its own numbers: behind the Qi champion 1.19 of his heights, 0.44 to his far side from the raider, at his shoulders,
    // looking 0.77 ahead and 0.6 of the lane across at the raider's chest: the raider's board and face come at the lens and the blade lies across the board between
    // them; round 10's lens 4 m to the raider's side looked along the arm, and the blade went into the board point first)
    CAMS.joust = impactCam(t => { const q = PQ.sample(warp(t)), rs = Math.sign(lane) || 1, sh = QM.shoulders ?? QM.chest + .3; return { pos: v(q.x - fx * 1.35 * hY - rx * rs * .85 * hY, GY + sh + .22, q.z - fz * 1.35 * hY - rz * rs * .85 * hY), look: v(q.x + fx * .77 * hY + rx * rs * (Math.abs(lane) + .25 * hY), GY + RM.chest - .1, q.z + fz * .77 * hY + rz * rs * (Math.abs(lane) + .25 * hY)), fov: 40, roll: 0 }; }, rideImpacts.joust ?? []);   // (b1: at 0.44 of his heights to the side the raider's face passed behind the Qi champion's head; the lane here is narrower than the test's)
    // fall6: low at the fall, on the far side of his lane from the striker, his horse running on out of the frame
    // (round 10, Opus M3, Gemini B4: "his horse runs on" with no horse. The lens low on the far side of where he lies from the way his horse ran, looking along the lane
    // past him: he lies sharp in the near third, his horse runs on away from the lens beyond him, soft, and the hammer's first troop stands beyond it. Round 09's lens
    // looked square across the lane, and the horse had left its frame by the cut)
    // (round 11, Opus B1, the third round on the fall: a change of method, HORSE_RIDING S10's fall6 by its own numbers, from the man in the air beside his horse: low, square to
    // his lane on its far side from the striker (the south: the low sun behind the lens, the raider foot and the anvil a band beyond), 2.1 of his heights off, looking 0.6 m
    // ahead of where he lands along his way; the horse crosses the frame running on, he lands and lies. Round 10's lens down the lane had him soft and the horse a dot)
    // (b1: then in on the body once he is down, as S10's on6 follows fall6: 2.1 -> 1.35 of his heights, the look lowered to him)
    const sp = joust.spot; { const rs = Math.sign(lane) || 1, rgx = -fx, rgz = -fz, L = joust.land ?? (ST.unseat + .35), E = endOf('unseat'); CAMS.unseat = impactCam(t => { const k = u(t, 'unseat'), p = smooth(L + .1, E + .2, t), D = (2.1 - .75 * p) * RM.head; return { pos: v(sp[0] + rgx * (.6 - .4 * k) + rx * rs * D, GY + .19 * RM.head + .12 - .1 * p, sp[1] + rgz * (.6 - .4 * k) + rz * rs * D), look: v(sp[0] + rgx * (.6 - .5 * p), GY + (.34 - .14 * p) * RM.head, sp[1] + rgz * (.6 - .5 * p)), fov: 42, roll: 0 }; }, rideImpacts.fall ?? []); }   // (final b: 31 degrees off the lane, not along it: from its end his head was a soft block in the near frame and the horse a speck)
  }
  // III: among them (9:58.00-9:58.37): four or five of the bands at the middle distance, the anvil a band behind; from the snow's open side (north)
  // (round 05, critic 2's U3: the first volley comes down on the right raider block, at a man's height on the raiders' face side (west of them), the line
  // to the men it hits kept clear (clearCam's sight); it held the raider horse standing, a statue troop from 7.5 m up)
  // (round 06, Opus B1 and B2, CAMERA_SHOTS 21 and the camera-shots test's S21, "follow what flies": the lens travels with one arrow of the first volley
  // on its lobbed arc, 2.4 m behind it and a little to its right, the raider block coming up ahead; in its last 13 frames it stops 4.8 m short of the man
  // the arrow strikes, at a man's height on his face side, and the arrow goes on into him; he goes down where he stands and the men beside him raise their
  // boards (the engine's startle), at most five readable (the film's few and keep-out). Round 05's lens stood 6.5-10 m off a block of 70 calm faces)
  { const vol = BATTLE.arrows.filter(a => String(a.by).startsWith('qiArch2') && a.t0 < ST.rdCav && a.hitAt), end = endOf('rdCav');
    const hits = vol.filter(a => a.into === 'body' && a.who && a.hitAt > ST.rdCav + .75 && a.hitAt < end - .3).map(a => ({ a, w: BATTLE.where(a.who, a.hitAt) }));
    const A = hits.sort((p, q) => p.w.x - q.w.x)[0]?.a ?? null;   // (of the men it strikes, the one nearest the block's face to the arrows: the lens comes in behind the arrow, from the west)
    if (A) { const Lp = [A.to[0], A.to[2]], hx = A.to[0] - A.from[0], hz = A.to[2] - A.from[2], hn = Math.hypot(hx, hz) || 1, u = [hx / hn, hz / hn], r = [-u[1], u[0]];
      const follow = t => { const e = AB.arrowAt(A, Math.min(t, A.t0 + A.T - 1 / 30), { ground: GY }), p = v(...e.p), d = v(...e.d); return { pos: p.clone().addScaledVector(d, -2.4).add(v(r[0] * .8, .35, r[1] * .8)), look: p.clone().addScaledVector(d, 6).lerp(v(Lp[0], GY + 1.3, Lp[1]), .5), fov: 44, roll: -.05 }; };   // (round 08: the arrow comes down steeply now; looking only along it the lens saw bare snow: half way to the men it is going into)
      const lw = (() => { const x = u[0], z = u[1] - .75, n = Math.hypot(x, z) || 1; return [x / n, z / n]; })();   // (round 07, Opus B1: looking north-east along the block, so its front and the centre block beyond stand behind the four as a soft band; looking east they stood before open snow)
      const land = t => { const k = Math.max(0, t - (A.hitAt - .5)); return { pos: v(Lp[0] - lw[0] * (5.2 - .3 * k), GY + 1.2, Lp[1] - lw[1] * (5.2 - .3 * k)),   /* (b3: low and close, BODY_ACTING S1's lens: the five fill the frame and stand over their block) */   /* (round 08: 5 m, the five filling the frame) */ look: v(Lp[0] + lw[0] * .6, GY + 1.5, Lp[1] + lw[1] * .6), fov: 42, roll: -.03 }; };   /* (b4: at 4.2 m the struck man went down into the near foreground) */
      const t0 = A.hitAt - .55, t1 = A.hitAt - .12;
      CAMS.rdCav = Object.assign(t => { const s = smooth(t0, t1, t); if (s <= 0) return follow(t); const a = follow(t), b = land(t); if (s >= 1) return b; return { pos: a.pos.clone().lerp(b.pos, s), look: a.look.clone().lerp(b.look, s), fov: lerp(a.fov, b.fov, s), roll: lerp(a.roll, b.roll, s) }; },
        { arrow: A, struck: A.who, land: [t0, t1], lookDir: lw, spot: { pos: [Lp[0] - u[0] * 4.8, Lp[1] - u[1] * 4.8], clear: 0 } }); }
    else { const at = vol.length ? [vol.reduce((q, a) => q + a.to[0], 0) / vol.length, vol.reduce((q, a) => q + a.to[2], 0) / vol.length] : [FIELD.rdInf3[0], FIELD.rdInf3[1]];
      CAMS.rdCav = clearCam(at, ST.rdCav, end, { dists: [6.5, 8, 10], prefer: 180, spread: 70, h: 1.7, up: 1.3, fov: 44, push: .4 }); }
    CAMS.rdFollow ??= CAMS.rdCav; }   // (round 14: the volley in the sky is its own shot; the film lays both lenses, this is the study's)
  // (round 05's first-volley lens: builder/scratch/armyRushBattleMoves.before-06.js)
  // (CAMS.mass: with the fights below: round 06, F1's first exchange)
  /**
   * A close fight's own lens: the sword-fight test's two-shot (square to the line on the striker's sword side, 4.6-6.2 m off, low), clear of
   * every copy and with a clear line to the pair over [from, to] (clearSpot's sight), both faces sharp (twoSharp), the blows' kick and
   * punch-in by a fight's tiers (impactCam, fightTier).
   */
  const fightCam = (id, from, to, { h = .8, up = 1.2, fov = 38, spread = 15, dists = [4.8, 5.4, 6.0] } = {}) => {   // (within 15 degrees of square, as swordFightMoves.js's pair(): at 45 the lens stood behind a shoulder and the two read as one body, the lead's note of 03:15)
    const b = fights.built[id], P = fights.place(id, b.T1), byQ = b.after.who === 'r', f = byQ ? P.line : [-P.line[0], -P.line[1]], back = [-f[0], -f[1]], right = [-f[1], f[0]];
    const dir = [back[0] * Math.sin(.17) + right[0] * Math.cos(.17), back[1] * Math.sin(.17) + right[1] * Math.cos(.17)], prefer = Math.abs(P.line[1]) < .7 ? -90 : Math.atan2(dir[1], dir[0]) * 180 / PI;   // (round 07, Opus B1, Gemini R1: a pair whose line runs east-west is filmed from the north, looking south toward the lines 16-40 m off, a soft band behind it; from its sword side it stood on bare snow)
    let c = clearCam(P.mid, from, to, { dists, prefer, spread, h, up, fov, push: .15, sight: { skip: [b.fg.q, b.fg.r] } });
    // (a man within 2.2 m of the lens fills the frame with his back: check-film-crowdcam's rule, and round 03's F3, a Qi man of the anvil's flank 1.6 m off the lens, a dark wedge over a third of the frame)
    const worse = sp => sp.blocked + Math.max(0, 2.2 - sp.clear);
    // (then further round, a step at a time, until no man comes within 2.2 m: as square as the ground allows)
    // (square on the other side of the pair before further round)
    for (const [sp, pf] of [[15, prefer + 180], [30, prefer], [30, prefer + 180], [60, prefer], [60, prefer + 180], [110, prefer]]) { if (c.spot.blocked <= .25 && c.spot.clear >= 2.2) break; const c2 = clearCam(P.mid, from, to, { dists: [4.8, 5.6, 6.4, 7.2], prefer: pf, spread: sp, h, up, fov, push: .15, sight: { skip: [b.fg.q, b.fg.r] } }); if (worse(c2.spot) < worse(c.spot)) c = c2; }
    const raw = t => { const o = c(t), pl = fights.place(id, Math.min(t, b.T2)), m = pl.mid; o.look.set(m[0], GY + up, m[1]); return o; };
    // (both faces sharp, read from the fight's own performance at t: the figures are posed after the lens is asked, so their heads are a frame stale)
    const headOf = side => t => { const pl = fights.place(id, t), w = side === 'q' ? pl.q : pl.r; return v(w.x, GY + 1.75, w.z); };
    const cam = impactCam(t => CS.fewSharp(raw(t), [headOf('q')(t), headOf('r')(t)], { behind: 4 }), impacts ?? [], { tier: fightTier });   // (round 06: both sharp, the men behind them as soft as that allows; twoSharp never opened past f/2, and F3's two walls of copies stood sharp)
    cam.spot = c.spot; return cam;
  };
  if (fights) {
    // (round 06, the user's 0:31 note and Opus B3: F1's first exchange is in "Among them" (its full figures from that shot, a sword's reach apart, the raider's
    // diagonal laid across the board), then one fight at a time. Each fight's deciding blow in a two-shot of its own from the side, both men sharp and the
    // blade's entry seen (SWORD_FIGHT S10's broadside: Opus B4 and M5, Gemini F7), pushing in; never past a shoulder that fills the frame (round 05's
    // over(): the striker's head 1.2-2 m from the lens, soft over 40% of the picture). Between fights the kit's whip (6 frames).)
    const [, F2, F3] = ['F1', 'F2', 'F3'].map(id => fights.built[id].fg), t2 = F2.t0 - .1, t3 = F3.t0 - .1;
    CAMS.mass = fightCam('F1', ST.mass, ST.fights);
    const c2b = fightCam('F2', t2, t3), c3b = fightCam('F3', t3, endOf('fights'));
    const c2 = fightWhip(c2b, { at: t2, pan: -28 }), c3 = fightWhip(c3b, { at: t3, pan: 28 });
    const broad = (id, from, to) => { const b = fights.built[id], T2 = b.T2, u = b.u, n = [-u[1], u[0]];
      // (the side with fewer men of the battle within 7 m of the lens over the shot)
      const crowd = s => { let k = 0; for (let t = from; t < to; t += .25) { const pl = fights.place(id, Math.min(t, T2)), Lc = [pl.mid[0] + n[0] * s * 4, pl.mid[1] + n[1] * s * 4]; for (const m of BATTLE.men) { if (m.id === b.fg.q || m.id === b.fg.r) continue; const w = BATTLE.where(m.idx, t); if (Math.hypot(w.x - Lc[0], w.z - Lc[1]) < 7) k++; } } return k; };
      const S = Math.abs(n[1]) > .2 ? (n[1] < 0 ? 1 : -1) : (crowd(1) <= crowd(-1) ? 1 : -1);   // (round 07: the side from which the lens looks south, toward the lines, so the battle is a soft band behind the pair; round 06 chose the emptier side and the trees stood behind)
      const raw = t => { const pl = fights.place(id, Math.min(t, T2 + .4)), k = Math.max(0, t - from), dd = 5.2 - .3 * k; return { pos: v(pl.mid[0] + n[0] * S * dd - u[0] * .4, GY + 1.35, pl.mid[1] + n[1] * S * dd - u[1] * .4), look: v(pl.mid[0], GY + 1.2, pl.mid[1]), fov: 36, roll: .06 * S }; };
      const headOf = side => t => { const pl = fights.place(id, Math.min(t, T2 + .4)), w = side === 'q' ? pl.q : pl.r; return v(w.x, GY + 1.7, w.z); };
      return impactCam(t => CS.fewSharp(raw(t), [headOf('q')(t), headOf('r')(t)], { behind: 4 }), impacts ?? [], { tier: fightTier }); };
    const D = ['F1', 'F2', 'F3'].map(id => fights.built[id].T2 - 10 / 30), O = [broad('F1', ST.fights, t2), broad('F2', D[1], t3), broad('F3', D[2], endOf('fights'))];
    CAMS.fights = t => (t < t2 ? O[0](t) : t < t3 ? (t < D[1] ? c2(t) : O[1](t)) : (t < D[2] ? c3(t) : O[2](t))); CAMS.fights.parts = [O[0], c2b, c3b]; CAMS.fights.overs = D; CAMS.fights.whips = [t2, t3];
  } else if (ST.fights !== undefined) CAMS.fights = pairCam(ST.fights, endOf('fights'), FIELD.skirmMeet, { dists: [4.2, 5.2], h: .75, prefer: -90 });   // (round 08: the close fights are the sword-fight test's own lenses, armyRushBattleDuels.js, set by the film)
  // the archers loose (ARCHERY: the three close ones are createArcher figures), from their open side at their height
  // (round 06, Opus B4 and B2, Gemini F2: ARCHERY S3's rank seen from ahead and below, 8.6 m off, so the three close archers (createArcher figures) and
  // their captain stand ACROSS the frame near one depth, every one sharp; the lobbed arrows climb out over the lens. Round 05's lens stood at their open
  // end looking along the rank, focused on its middle at f/0.60: the nearest archer was soft by 12 px)
  // (round 08, Opus M2, Gemini B2: ARCHERY S3's own lens for a rank, "rank": low before it and beyond its end, a dolly across it: the four of its end and their
  // captain across the frame, each drawing on his own moment, the rank behind them soft; round 07's from the south had the volley's composition again)
  CAMS.archers = (() => { const s = BATTLE.men.filter(m => m.unit === 'qiArch2' && m.row === 0); const w = archersAt ?? BATTLE.where(s[4].idx, ST.archers); return t => { const k = t - ST.archers; return { pos: v(w.x + 6.6 - .25 * k, GY + .7, w.z + 5.2 - .3 * k), look: v(w.x - .8, GY + 1.5, w.z - 2.4), fov: 42, roll: -.04 };   /* (round 07: from the south of the pair, the rank behind them a soft band; round 06 from ahead and below had them alone on snow) */ }; })();
  // ... and the men they strike in the outer raider block (the volley's arrows arriving), from clear ground
  // ... and the men they strike in the outer raider block (round 06, Opus B1/B2, the user's 0:28 notes, the camera-shots test's S20: low among a few of
  // them on the block's open south flank, 4.7 m off at a man's height: the arrows come down among them, one goes into the man the lens is on and he goes
  // down where he stands; the men beside him have their boards up, each his own way (the engine's startle); at most five readable, the rest of the block
  // soft or left out. Round 05's lens stood 5.5-8.5 m off and 2 m up over a block of 70, its arrows unseen)
  CAMS.struck = (() => { const end = endOf('struck'), own = a => String(a.by).startsWith('qiArch2') && a.t0 > ST.archers && a.t0 < ST.struck, hits = BATTLE.arrows.filter(a => a.into === 'body' && a.who && own(a) && a.hitAt > ST.struck + .9 && a.hitAt < end - .08).map(   /* (round 08: the archers' own volley, loosed in their shot; an arrow of the one before landed 0.3 s into this shot and the sky was never seen) */a => ({ a, w: BATTLE.where(a.who, a.hitAt), m: BATTLE.byId(a.who) })).filter(o => RD_INF.includes(o.m?.unit));
    const H = hits.sort((p, q) => (q.w.z + .5 * q.w.x) - (p.w.z + .5 * p.w.x))[0] ?? null;   // (the man nearest the block's south flank and its rear: open snow beside him)
    // (round 08, Opus B2, the user: "arrows come down from the sky": ARCHERY S4's sky, then its rain (CAMERA_SHOTS S20's lens that is up when the strike begins and comes
    // down with it): the lens tipped up at the volley high over them and nosing down, then down with it in 0.5 s onto the five as it arrives)
    if (H) { const W = H.w, P0 = [W.x + .3, W.z + 5.6], ha = H.a.hitAt;   /* (b4: at 4.6 m and low, a wall of backs and boards) */ return Object.assign(t => { const k = t - ST.struck, up = 1 - smooth(ha - .95, ha - .4, t); return { pos: v(P0[0] + .2 * k, GY + 1.05 + .35 * (1 - up), P0[1] - .3 * k), look: v(W.x + .2 - 4.5 * up, GY + 1.4 + 8.4 * up, W.z - 2 - 1.5 * up), fov: 40 + 6 * up, roll: .05 - .06 * up }; }, { struck: H.a.who, arrow: H.a, spot: { pos: P0, clear: 0 } }); }
    const hs = BATTLE.arrows.filter(a => a.into === 'body' && a.hitAt > ST.struck && a.hitAt < end).sort((p, q) => p.hitAt - q.hitAt); const a = hs[0] ?? BATTLE.arrows.find(q => q.hitAt > ST.struck) ?? BATTLE.arrows[0], w = BATTLE.where(a.who ?? a.by, a.hitAt);
    // (round 05's lens, when no man is struck in the shot)
    return clearCam([w.x, w.z], ST.struck, end, { dists: [5.5, 7, 8.5], prefer: 150, spread: 120, h: 2.0, up: 1.3, fov: 40, push: .3 }); })();
  // a raider at the back of the right block turns to the riders at his back (FACIAL_ACTING, BODY_ACTING): from behind the block, at his face
  // (north-east of him: the hammer comes down from the south-east and passes 5-7 m off the lens)
  // the raider who turns: the lens behind the rear rank's end, where he will look (toward the riders), a little to the open side,
  // at his face's height: his back first, then his head and his body come round into it (FACIAL_ACTING: a face that reads)
  CAMS.turn = (() => { const w = turner ?? { x: 7, z: 30 }, r = riders ?? { x: w.x + 20, z: w.z + 3 }, d0 = Math.hypot(r.x - w.x, r.z - w.z) || 1, bx = (r.x - w.x) / d0 + 1.6, bz = (r.z - w.z) / d0, d = Math.hypot(bx, bz) || 1, ux = bx / d, uz = bz / d;   // (round 04: toward the riders but mostly behind the rank, east: in the rank's own line the lens stood 1.1 m from his neighbour)
    return t => { const k = Math.min(1, Math.max(0, (t - ST.turn) / 1.9)), dist = 3.1 - .45 * k, side = .8, pos = v(w.x + ux * dist - uz * side, GY + 1.62, w.z + uz * dist + ux * side), look = v(w.x, GY + 1.72, w.z); return { pos, look, fov: 32, roll: .015, lens: { focus: pos.distanceTo(look) } }; }; })();   // (focused on his head by its distance: b3's first frame was his hood's back out of focus)
  // down, and his horse runs on (act IV down4): low where he lies, from clear ground (nobody of the troops behind him passes the lens)
  if (chase?.spot) { const c = clearCam(chase.spot, ST.chaseDown, endOf('chaseDown'), { dists: [4.6, 5.6, 6.8], prefer: chase.prefer ?? null, spread: 110, h: .6, up: .55, fov: 42, push: .55 });
    CAMS.chaseDown = Object.assign(t => { const o = c(t), k = Math.max(0, t - ST.chaseDown), fx = o.look.x - o.pos.x, fz = o.look.z - o.pos.z, n = Math.hypot(fx, fz) || 1; o.pos.x += -fz / n * .16 * k; o.pos.z += fx / n * .16 * k; return o; }, { spot: c.spot }); }   /* (round 13: never still) */
  else CAMS.chaseDown = CAMS.driven;
  // IV: the wheel (act V wheel4): a still lens outside the turn, at 0.42 of a rider's height, panning with the troop's open end as it comes round
  // IV: the wheel (round 06, Opus M1, the crowd test's case C, S7): over the hammer from behind and above, gaining on it as it wheels in at the gallop: the
  // nearest riders slide out under the lens (smeared), the raider block's backs come up ahead; nobody readable. Round 05's still lens outside the turn
  // showed twelve readable riders side-on, their horses overlapping
  CAMS.wheel = (() => { const ids = BATTLE.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse').map(m => m.idx);
    const at = t => { let x = 0, z = 0, n = 0; for (const i of ids) { const h = BATTLE.horseOf(i, t); if (!h.ridden) continue; x += h.x; z += h.z; n++; } return n ? [x / n, z / n] : [20, 40]; };
    const mass = t => { const p = at(t), a = at(t - .35), b = at(t + .35), dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1; return { x: p[0], z: p[1], dir: [dx / d, dz / d] }; };
    // (round 10, Opus M4, Gemini B4: from the riders' outer side (side +), higher, so the anvil's contact with the raider line stays out of the frame on the inner side and no
    // raider's face reads: round 09's lens from the inner side framed the two hosts pressed front to front and about 20 raiders face-on at its end)
    const o = CS.overTheMass(mass, { at: ST.wheel, len: 2.6, back: [24, 12],   /* (round 11: 2.6 s of arc in a shot of 1.6, so it ends well before the contact comes large into the frame) */ up: [18, 15], side: [12, 8], ahead: [16, 19], lookY: [1.2, 1.3], fov: 46, roll: [-6, 2], ground: GY });   // (round 12, Gemini M1: from further outside and less far ahead: the pressed fronts stood at the frame's left over the whole shot)
    return Object.assign(t => { const c = o(t), m = mass(t); return CS.deepLens(c, v(m.x + m.dir[0] * 12, GY + 1, m.z + m.dir[1] * 12), 6); }, { big: true }); })();
  // (round 05's wheel lens: builder/scratch/armyRushBattleMoves.before-06.js)
  // the cut from the saddle (act VIII cut5): past the rider's sword shoulder at the struck man's face: the lens on his side of the man, a little
  // off the rider's line, at a man's height, looking half way from his face to the rider's shoulder; clear of the troop's other lanes (clearSpot)
  // round where the horse comes from
  { const SB = strikeBlows(BATTLE), c = SB.cut, w = c ? (strikeAt?.cut ?? BATTLE.where(c.to, c.t)) : { x: 8, z: 18 }, h = c ? BATTLE.horseOf(c.by, c.t - .5) : { x: w.x + 6, z: w.z };
    const from = Math.atan2(h.z - w.z, h.x - w.x) * 180 / PI;
    // (the struck man is in the rear rank of a block, with the troop's other lanes beside his rider: at a man's height no spot round him is clear of
    // the rank or the horses (clearSpot found 0.75 m). So the lens stands along the rank, 5.5 m off, at 4.2 m: over the rear rank's heads, under the
    // riders' line of sight, the man in profile as he faces the rider and the blade coming down on him; it looks half way from his head to the
    // rider's shoulder, as cut5 does)
    const rk = c ? (() => { const a = BATTLE.where(c.to, c.t), mates = BATTLE.men.filter(m => m.unit === BATTLE.men[c.to].unit && m.row === BATTLE.men[c.to].row && m.id !== BATTLE.men[c.to].id).map(m => BATTLE.where(m.idx, c.t)); let best = null; for (const q of mates) { const d = Math.hypot(q.x - a.x, q.z - a.z); if (d > .5 && (!best || d < best.d)) best = { d, dir: [(q.x - a.x) / d, (q.z - a.z) / d] }; } return best?.dir ?? [0, 1]; })() : [0, 1];
    // (along the rank on the side the horse comes from: he has turned to it, so his face is to the lens; from the other side it was turned 145 degrees away, check-film-camera on hold b1)
    const along = (rk[0] * (h.x - w.x) + rk[1] * (h.z - w.z)) > 0 ? rk : [-rk[0], -rk[1]], hx = h.x - w.x, hz = h.z - w.z, hn = Math.hypot(hx, hz) || 1;
    // (hold b3: along the rank, the man beside him in it stood between the lens and him on the frame of the cut, and the blade came down behind his
    // head. So the lens is chosen round the struck man, from his facing -60 to 60 degrees, 6 or 7 m off, 4.2, 5 or 5.8 m up: a place where no other
    // man's head comes within 0.95 m of its line to his head over the shot, no rider's head within 0.7 m nor horse within 1 m, and nothing within
    // 2.85 m of the lens; of those the one nearest 30 degrees to the side away from the rider at the cut, so the rider is seen beside him; failing
    // all, the one with the fewest frames crossed)
    const pick = c ? (() => {
      const f5 = BATTLE.horseOf(c.by, c.t - .5), fx = f5.x - w.x, fz = f5.z - w.z, fn = Math.hypot(fx, fz) || 1, a0 = Math.atan2(fz / fn, fx / fn), HD = 1.62;
      const hc = BATTLE.horseOf(c.by, c.t), away = -Math.sign((hc.x - w.x) * -fz / fn + (hc.z - w.z) * fx / fn) || 1;
      const frames = []; for (let t = ST.strike; t < endOf('strike'); t += 1 / 15) frames.push(BATTLE.men.filter(m => m.idx !== c.to).map(m => [m, BATTLE.where(m.idx, t)]).filter(([, q]) => Math.hypot(q.x - w.x, q.z - w.z) < 14).flatMap(([m, q]) => m.kind === 'horse' ? [[q.x, 2.55, q.z, .7], [q.x, 1.5, q.z, 1.0]] : [[q.x, HD, q.z, .95]]));
      const test = (phi, d, y) => { const a = a0 + phi * PI / 180, L = [w.x + Math.cos(a) * d, GY + y, w.z + Math.sin(a) * d], D = [w.x - L[0], GY + HD - L[1], w.z - L[2]], LL = D[0] ** 2 + D[1] ** 2 + D[2] ** 2, tot = Math.sqrt(LL); let blocked = 0, near = Infinity;
        for (const pts of frames) { let b = false; for (const [x, hy, z, r] of pts) { const q = [x - L[0], GY + hy - L[1], z - L[2]], u = Math.max(0, Math.min(1, (q[0] * D[0] + q[1] * D[1] + q[2] * D[2]) / LL)); if (u * tot < tot - .45 && Math.hypot(q[0] - u * D[0], q[1] - u * D[1], q[2] - u * D[2]) < r) b = true; near = Math.min(near, Math.hypot(q[0], q[1], q[2]) - r); } if (b) blocked++; }
        return { phi, d, y, a, blocked: blocked / (frames.length || 1), near }; };
      const all = []; for (const phi of [-60, -45, -30, -15, 0, 15, 30, 45, 60]) for (const d of [6, 7]) for (const y of [1.7, 2.4, 4.2, 5, 5.8]) all.push(test(phi, d, y));
      // (hold b2: on the side "away" the cutter's horse came between the lens and the man: the side his horse does not cross, measured over the shot)
      const cutterBlock = o => { let b = 0, n = 0; for (let t = ST.strike; t < endOf('strike'); t += 1 / 15) { n++; const hq = BATTLE.horseOf(c.by, t), L0 = [w.x + Math.cos(o.a) * o.d, w.z + Math.sin(o.a) * o.d], dx = w.x - L0[0], dz = w.z - L0[1], ll = dx * dx + dz * dz || 1, uu = clamp(((hq.x - L0[0]) * dx + (hq.z - L0[1]) * dz) / ll); if (uu < .92 && Math.hypot(L0[0] + uu * dx - hq.x, L0[1] + uu * dz - hq.z) < 1.4) b++; } return b / (n || 1); };
      const ok = [test(70 * away, 6.5, 1.75), test(-70 * away, 6.5, 1.75), test(110 * away, 6.5, 1.75), test(-110 * away, 6.5, 1.75)].map(o => ({ ...o, cb: cutterBlock(o) })).sort((A, Bq) => A.cb - Bq.cb || A.blocked - Bq.blocked);   // (round 06: across the rider's line at a man's height, the side away from him first; whoever stands between is left out by the film's keep-out)
      return ok[0] ?? all.sort((A, Bq) => A.blocked - Bq.blocked || Bq.near - A.near)[0]; })() : null;
    // (round 08, Opus B4, Gemini B5: HORSE_RIDING S12's own lens for this blow, cut5 (horseRidingMoves.js): back along the rider's way 6.6 m from the struck man,
    // out beyond him from the rider's lane by 1.4 times his own offset from it, at 1.75 m, looking at him: he faces it as he faces the rider, and the rider passes
    // BESIDE him, not between; round 07's lens across the lane had the horse between, and the man's going down was behind it, b2's frames)
    const cut5 = c ? (() => { const hq = BATTLE.horseOf(c.by, c.t), hp = BATTLE.horseOf(c.by, c.t - .35), fx0 = hq.x - hp.x, fz0 = hq.z - hp.z, fn = Math.hypot(fx0, fz0) || 1, f = [fx0 / fn, fz0 / fn], r = [-f[1], f[0]], side = (w.x - hq.x) * r[0] + (w.z - hq.z) * r[1], sg = Math.sign(side) || 1, out = Math.max(1.4 * Math.abs(side), 1.2) * sg;
      return t => { const k = Math.max(0, t - ST.strike), d = 6.6 - .45 * k; return { pos: v(w.x - f[0] * d + r[0] * out, GY + 1.75, w.z - f[1] * d + r[1] * out), look: v(w.x - f[0] * .1 - r[0] * .3 * sg, GY + 1.6, w.z - f[1] * .1 - r[1] * .3 * sg), fov: 44, roll: .02 /* (round 15: wider and higher: with three of his rank beside him the rider's head was cut by the top at the cut, Gemini m8) */ }; }; })() : null;
    const base = cut5 ?? (pick ? t => { const k = Math.max(0, t - ST.strike), dd = pick.d - .4 * k; return { pos: v(w.x + Math.cos(pick.a) * dd, GY + pick.y, w.z + Math.sin(pick.a) * dd), look: v(w.x + hx / hn * .6, GY + 1.85, w.z + hz / hn * .6), fov: 40, roll: 0 }; }
      : t => { const k = Math.max(0, t - ST.strike); return { pos: v(w.x + along[0] * (6.2 - .4 * k) + hx / hn * .8, GY + 5.0, w.z + along[1] * (6.2 - .4 * k) + hz / hn * .8), look: v(w.x + hx / hn * .6, GY + 1.85, w.z + hz / hn * .6), fov: 40, roll: 0 }; });
    base.spot = pick ? { pos: [w.x + Math.cos(pick.a) * pick.d, w.z + Math.sin(pick.a) * pick.d], clear: +pick.near.toFixed(2), blocked: pick.blocked, overHeads: true, phi: pick.phi, up: pick.y } : { pos: [w.x + along[0] * 5.5, w.z + along[1] * 5.5], clear: 0, blocked: 0, overHeads: true };
    CAMS.strike = impactCam(t => { const o = base(warp(t)); return { ...o, lens: { focus: o.pos.distanceTo(v(w.x, GY + 1.6, w.z)) } }; }, rideImpacts.cut ?? []); CAMS.strike.spot = base.spot; CAMS.strike.blow = c;
    const bw = SB.bowl, wb = bw ? (strikeAt?.bowl ?? BATTLE.where(bw.to, bw.t)) : { x: w.x, z: w.z + 4 }, hb = bw ? BATTLE.horseOf(bw.by, bw.t - .5) : { x: wb.x + 6, z: wb.z }, fb = Math.atan2(hb.z - wb.z, hb.x - wb.x) * 180 / PI;
    // bowled over (bowl8): on his side away from the horse's lane, a little toward where it comes from, a metre up, looking at him with the horse
    // beyond him (on the lane's side the horse's flank filled the frame: hold b1's frames)
    // (as the cut's: along his rank over its heads and its riders', 7 m off and 5 m up on the side the horse does not come from, the man and the horse's shoulder throwing
    // him in the frame; a lens at a man's height stood in the rank's backs or under the passing horses, 1.25 m clear at best: the study, hold b1)
    const rkB = bw ? (() => { const a = BATTLE.where(bw.to, bw.t), mates = BATTLE.men.filter(m => m.unit === BATTLE.men[bw.to].unit && m.row === BATTLE.men[bw.to].row && m.id !== BATTLE.men[bw.to].id).map(m => BATTLE.where(m.idx, bw.t)); let best = null; for (const q of mates) { const d = Math.hypot(q.x - a.x, q.z - a.z); if (d > .5 && (!best || d < best.d)) best = { d, dir: [(q.x - a.x) / d, (q.z - a.z) / d] }; } return best?.dir ?? [0, 1]; })() : [0, 1];
    const alB = (rkB[0] * (hb.x - wb.x) + rkB[1] * (hb.z - wb.z)) > 0 ? [-rkB[0], -rkB[1]] : rkB, hxB = hb.x - wb.x, hzB = hb.z - wb.z, hnB = Math.hypot(hxB, hzB) || 1;
    const hv = bw ? BATTLE.horseOf(bw.by, bw.t + .25) : { x: hb.x + 1, z: hb.z }, hd0 = [hv.x - hb.x, hv.z - hb.z], hdn = Math.hypot(...hd0) || 1, hd = [hd0[0] / hdn, hd0[1] / hdn], hnL = [-hd[1], hd[0]], sideB = Math.sign((wb.x - hb.x) * hnL[0] + (wb.z - hb.z) * hnL[1]) || 1;
    // (round 12, Opus/Gemini, the third round on the bowl: HORSE_RIDING S12's bowl8 by its numbers (horseRidingMoves.js: 4.6 m before the man along his facing and 3.4 m to his side
    // away from the horse, a metre up, looking 0.6 m behind him, 44 degrees, closing 0.4 m/s): his face as the horse comes at him and he is thrown away from the lens; round 11's
    // lens abeam on his side, 7.5 m out, had his back and the horse's muzzle over his head)
    const hb0 = bw ? BATTLE.horseOf(bw.by, bw.t) : { x: wb.x + 1, z: wb.z }, fm0 = [hb0.x - wb.x, hb0.z - wb.z], fmn = Math.hypot(...fm0) || 1, fm = [fm0[0] / fmn, fm0[1] / fmn], rm = [-fm[1], fm[0]], hLine = Math.sign(-((wb.x - hb.x) * hnL[0] + (wb.z - hb.z) * hnL[1]) * (hnL[0] * rm[0] + hnL[1] * rm[1])) || 1;
    const bb = t => { const k = Math.max(0, t - ST.strikeBowl), back = 3.0 - .3 * k, out = 5.0 - .2 * k; return { pos: v(wb.x - hd[0] * back + hnL[0] * sideB * out, GY + 1.2, wb.z - hd[1] * back + hnL[1] * sideB * out), look: v(wb.x + hd[0] * (.6 + .9 * Math.min(1, k / .6)), GY + 1.45, wb.z + hd[1] * (.6 + .9 * Math.min(1, k / .6))), fov: 50, roll: .03 }; }; bb.spot = { pos: [wb.x - hd[0] * 2.8 + hnL[0] * sideB * 4.3, wb.z - hd[1] * 2.8 + hnL[1] * sideB * 4.3], clear: 0, blocked: 0 };   // (round 13)   // (round 12, the first final: on the other side the horse passed between him and the lens)
    CAMS.strikeBowl = impactCam(t => { const o = bb(warp(t)); return { ...o, lens: { focus: o.pos.distanceTo(v(wb.x, GY + 1.2, wb.z)) } }; }, rideImpacts.bowl ?? []); CAMS.strikeBowl.spot = bb.spot; CAMS.strikeBowl.blow = bw; }
  // pulled up among them (act II's rear, act VIII held5): low beside the horse where it stands, on the clearer side, a third of a horse's height up;
  // its line to the horse kept clear, 4.6 m up over the heads near it, 8-11 m off (round 05: at a third of a horse's height c1's frames had a Qi man's back over the whole frame)
  { const RR = rearOf(BATTLE); if (RR) { const hY = QM.head, rt = [-RR.fwd[1], RR.fwd[0]], want = (s) => Math.atan2(RR.fwd[1] * .55 + s * rt[1] * 1.5, RR.fwd[0] * .55 + s * rt[0] * 1.5) * 180 / PI;   /* (round 10, Gemini B4: 70 degrees off his horse's way, not 39: from the front three-quarters the rising head and forelegs covered his face and chest; from the side the rear and his face read together, as HORSE_RIDING S2 films a rear) */   /* (round 11: kept: at 95 +- 18 and at 65 +- 15 the clear spots it found saw his back and the side of his helmet, worse than this) */   /* (round 10, Gemini B4: 70 degrees off his horse's way, not 39: from the front three-quarters the rising head and forelegs covered his face and chest; from the side the rear and his face read together, as HORSE_RIDING S2 films a rear) */
      // (round 12, Opus m2, Gemini M2, the fourth round on the rear: HORSE_RIDING S5's rear by its numbers (horseRidingMoves.js: 0.9 of his mount's height ahead of where he stands and
      // 1.55 of it to the horse's left, closing 0.065 a second, 0.18 of it up, looking up at 0.61 of it, 44 degrees): low before the horse's shoulder, the neck rising beside him, not
      // between; round 11's clear spots at 70 degrees off his way had the rising head over his face)
      const S5 = RR.stop, f5 = RR.fwd, l5 = [f5[1], -f5[0]], S5cam = t => { const u = t - ST.rear; return { pos: v(S5[0] + f5[0] * .9 * hY + l5[0] * (1.55 - .065 * u) * hY, GY + .18 * hY, S5[1] + f5[1] * .9 * hY + l5[1] * (1.55 - .065 * u) * hY), look: v(S5[0] + f5[0] * .03 * hY, GY + (.61 + .03 * u) * hY, S5[1] + f5[1] * .03 * hY), fov: 44, roll: 0 }; };
      const a = clearCam(RR.stop, ST.rear, endOf('rear'), { dists: [6.5, 7.5, 8.5], prefer: want(1), spread: 35, h: 1.5, up: .62 * hY, fov: 40, push: 1.0, sight: { skip: [RR.id] } }), b = clearCam(RR.stop, ST.rear, endOf('rear'), { dists: [6.5, 7.5, 8.5], prefer: want(-1), spread: 35, h: 1.5, up: .62 * hY, fov: 40, push: 1.0, sight: { skip: [RR.id] } }), c = a.spot.clear >= b.spot.clear ? a : b;
      // (b2: from S5's front-left the rising neck covered his face: from abeam on his sword side at his chest, the neck rises beside him)
      const r5 = [l5[0], l5[1]], AB5 = t => { const u = t - ST.rear; return { pos: v(S5[0] + f5[0] * .2 * hY + r5[0] * (1.95 - .06 * u) * hY, GY + .5 * hY, S5[1] + f5[1] * .2 * hY + r5[1] * (1.95 - .06 * u) * hY), look: v(S5[0] + f5[0] * .25 * hY, GY + .74 * hY, S5[1] + f5[1] * .25 * hY), fov: 40, roll: 0 }; };
      CAMS.rear = Object.assign(AB5, { spot: { pos: [S5[0] + f5[0] * .9 * hY + l5[0] * 1.55 * hY, S5[1] + f5[1] * .9 * hY + l5[1] * 1.55 * hY], clear: 0 }, rider: RR.id }); if (0) CAMS.rear = Object.assign(t => ({ ...c(t), roll: 0 }), { spot: c.spot, rider: RR.id }); } else CAMS.rear = CAMS.round; }
  // the end: a crash push-in of 6 frames onto Haldor, held (FR 10:57.20-10:58.70)
  // the end (round 06, Opus M7, Gemini F10, CAMERA_SHOTS S14: a tilted push-in on Haldor as he raises his sword over the field won, the whole of it inside
  // the picture, never still. Round 05's held 2.6 s at 0.12 m/s: a locked frame)
  CAMS.end = leaderCam(haldorAt, EAST, { d: 4.2, h: 1.1, up: 2.05, side: .35, fov: 40, rate: .34, from: END_SHOT, roll: .16 });
  return CAMS;
}
