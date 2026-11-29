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
import { whipIn, twoSharp, travelCam as besideTrack, fightWhip } from '../cineShots.js';
import { impactCam, fightTier } from '../cineCamera.js';
import * as R from '../cineRide.js';
import { CHASE } from './armyRushBattleChase.js';
import { T as ST } from './armyRushBattleStory.js';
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
export const HALDOR_ROUTE = (() => { const [hx, hz] = FIELD.haldor; return [[0, hx, hz], [5.0, hx, hz], [8.2, hx - 1.5, 12.8], [PT.end, hx - 1.5, 12.8]]; })();
/** Where Haldor stands at t (no gait: the cameras' mark). */
export const haldorAt = t => { const r = AB.routeAt(HALDOR_ROUTE, t, { ease: .6 }); return { x: r.x, z: r.z }; };
/** The middle of the living men of some units at t. */
const midOf = (BATTLE, units, t) => { let x = 0, z = 0, n = 0; for (const u of units) for (const s of BATTLE.list(u, t)) { if (s.dead > .5) continue; x += s.x; z += s.z; n++; } return n ? [x / n, z / n] : [10, 0]; };

/** Every shot's lens by its id (armyRushBattleStory.js CUT), each t -> { pos, look, fov, roll }. */
export function createCams(BATTLE, { GY = 3, fights = null, joust = null, archersAt = null, impacts = null, turner = null, riders = null, warp = t => t, rideImpacts = {}, chase = null, strikeAt = null, archerAt = null } = {}) {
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
    haldor: leaderCam(haldorAt, EAST, { d: 3.4, h: 1.25, up: 1.55, side: .32, fov: 32, rate: .45, from: ST.haldor }),
    chief: leaderCam(CM, WEST, { d: 2.4, h: 1.5, up: 1.62, side: -.25, fov: 30, rate: -.35, from: ST.chief, roll: .03 }),
    // the anvil steps off: 0.35 m up, 4 m before the centre block's front, along it at 4.2 m/s (a man past the edge every 10-12 frames)
    stepOff: t => { const s = t - ST.stepOff, z = -8 + 4.2 * s, x = FIELD.qiInf2[0] + 4.2 + 1.2 * smooth(PT.start, PT.start + 1, t); return { pos: v(x, GY + .35, z), look: v(x - 2.2, GY + 1.0, z + 7), fov: 42, roll: .02 }; },
    // II: the hammer at a walk up the right flank, low beside it on its open side (the troop's own side away from the foot)
    // (on the troop's right, the open flank: its left is the other troop and the champion)
    // (round 05: the hammer walks up the flank out of every lens (critic 2's R1: no host walking in its own shot); this shot is the archers making ready for
    // their first volley, ARCHERY III's rank, each at his own moment: low in front of their unit's corner, travelling along it, looking up their line)
    cavGo: (() => { const [ax, az] = FIELD.qiArch2; return t => { const s = t - ST.cavGo; return { pos: v(ax + 6.5 + .5 * s, GY + .55, az - 5.5 + .7 * s), look: v(ax - 1, GY + 1.45, az + 1.5), fov: 38, roll: .04 }; }; })(),
    // at the same time: behind the right archer block as it looses its first volley over the anvil (the arcs climb out of the frame's top)
    // (round 05, critic 2's U3 and U5, ARCHERY III: the first volley flies past the lens: beside its flight between the archers and the anvil, at the arrows'
    // height (they fly flat, 1.5-2.2 m up, through the gap between the anvil's blocks), the archers' rank at the left of the frame; from below the archers it
    // saw only their backs, c1's frames)
    volley1: (() => { const [ax, az] = FIELD.qiArch2; return t => { const s = t - ST.volley1; return { pos: v(ax + 9 + .25 * s, GY + 1.8, az - 6), look: v(ax + 8 + .6 * s, GY + 2.0, az + .3), fov: 50, roll: .02 }; }; })(),
    rdCav: null,   // (round 05: the first volley's landing, below: clearCam needs the shot's times)
    // at the same time: the anvil marching, beside its right block, knee height (the hammer's dust far off to the right)
    anvilAdv: wrapCam(AB.alongFront(BATTLE, 'qiInf1', { side: 5, up: .45, back: -1.5, look: [0, 1.0, 1.5], ground: GY, from: ST.anvilAdv })),
    // ROUND 04 (critic 1, F4): the cavalry's lenses are the horse-riding test's for the same moments (horseRidingMoves.js cams), placed from the
    // measures of the mounts they frame (cineRide.mountMeasure: QM for a Qi rider on his 1.42, RM for a raider on his 1.22), on the battle's own
    // tracks: beside a gait travelling with it (section 8), the charge seen from ahead of the troop (act V ahead4), a long lens from behind one
    // champion (act VI closing6), the other's face from ahead (face6), over the striker's shoulder at the blow (pass6, impactCam), low at the fall
    // (fall6), a still lens at a horse's knee as the troops pass through each other (act VII clash7), beside the horse-archer as he draws
    // (act IV draw3), beside the man he shoots (struck4), low where he lies (down4), outside the wheel (act V wheel4), past the rider's sword
    // shoulder at the man he cuts down (act VIII cut5), and low at the man bowled over (bowl8).
    // beside the hammer at its walk: 8 m off its open (south) side, a little over a metre up, every hoof over the ground line (HORSE_RIDING section 8)
    // (round 05: the Qi champion rides out at a canter, beside him, travelling; the hammer behind walks out of the lens)
    cavRide: besideTrack(t => (joust?.paths?.q ? joust.paths.q.sample(t) : BATTLE.horseOf(LEAD.ride, t)), { side: 1, dist: 8.2, height: 1.1, lookUp: .48 * QM.head, fov: 33, ahead: 1.2 * QM.length, gain: .4, aim: .25, ground: GY, from: ST.cavRide }),
    // the charge (act II `charge`): travelling with the open end of the troop's front rank, 2.45 of his heights ahead and half of one to his outside, low:
    // he fills half the frame and the troop gallops beside him (from act V's ahead4, 12 m off, the riders were a quarter of the frame: hold b1's frames)
    cavLens: t => { const s = BATTLE.horseOf(LEAD.charge, t), k = t - ST.cavLens, w = BATTLE.horseOf(LEAD.charge, t + .4), a = BATTLE.horseOf(LEAD.charge, t - .4), d = Math.hypot(w.x - a.x, w.z - a.z) || 1, fx = (w.x - a.x) / d, fz = (w.z - a.z) / d, rx = -fz, rz = fx, hY = QM.head;
      return { pos: v(s.x + fx * (2.45 - .35 * k) * hY + rx * .48 * hY, GY + .23 * hY, s.z + fz * (2.45 - .35 * k) * hY + rz * .48 * hY), look: v(s.x, GY + .48 * hY, s.z), fov: 36, roll: 0 }; },
    // the troops through each other (act VII clash7): a still lens at a horse's knee, outside the crossing, square to the way the two troops cross
    // (their headings' difference), clear of every horse over the shot (clearSpot), the riders passing across the frame both ways
    // (16-22 m off on a long lens: at 11-15 m the raider troop passed 3.5 m from the lens and filled it with horses' flanks, hold b1's frames)
    ridersAfter: (() => { const C = MEET, c = clearCam(C, ST.ridersAfter, endOf('ridersAfter'), { dists: [16, 19, 22], prefer: CROSS, spread: 80, h: .28 * QM.top, up: .45 * QM.head, fov: 30, push: 1.2 }); const d = Math.hypot(c.spot.pos[0] - C[0], c.spot.pos[1] - C[1]), fov = 2 * Math.atan(QM.head * 3.2 / 2 / d) * 180 / PI; return Object.assign(t => ({ ...c(t), fov: Math.max(fov, 24), roll: 0 }), { spot: c.spot }); })(),   // (the frame holds three riders' heights: on a lens holding 1.6 the crossing was a wall of horses, hold b2)
    // their horse breaks: travelling behind the horse-archers' outside (west) flank, beyond the outermost of them, looking ahead along the flank and
    // across it to the raiders they gallop beside (from ahead of them it framed the archers coming on and none of the raiders)
    driven: besideTrack(AA, { side: 1, dist: 8, height: 2.4, lookUp: .5 * QM.head, fov: 44, ahead: -2 * QM.length, gain: 0, aim: 0, lookAhead: 18, ground: GY, from: ST.driven }),
    // drawn over the gallop (act IV draw3): beside him on his outside, a little ahead, at his eyes' height less a little: the raiders beyond him
    chaseDraw: besideTrack(AA, { side: 1, dist: 2.7, height: QM.eyes - .8, lookUp: QM.eyes - .45, fov: 36, ahead: 3.6, gain: 0, aim: 1, ground: GY, from: ST.chaseDraw }),
    // shot from his horse (act IV struck4): beside the man struck, on the side the arrow comes from, travelling with his horse
    chaseHit: impactCam(besideTrack(t => BATTLE.horseOf(CHASE.victim, t), { side: 1, dist: 1.23 * RM.head, height: RM.chest - .65, lookUp: RM.chest - .25, fov: 40, ahead: 1.48 * RM.head, gain: 0, aim: 1, ground: GY, from: ST.chaseHit }), rideImpacts.chase ?? []),
    // III: the anvil locked, from high behind Qi's left: the three fronts together, the archers behind shooting over them (arcs in the air)
    anvilWide: highWide('anvilWide', [-58, 30, -46], [-55, 28, -43], [-4, 0, 4], [-2, 0, 6], { fov: 46 }),
    // on the snow (fight-reference 9:55.90-9:57.97): the lens at knee height 24 m out on the open left wing (north of the two bands), the anvil's
    // blocks a thin band beyond them; it travels with the runners and closes, and in its last 7 frames it goes past the back of the first
    // fight's Qi man as he makes for his raider (the runner who wipes the lens, 9:57.87-9:57.97)
    footMeet: (() => { const [mx, mz] = FIELD.skirmMeet, end = endOf('footMeet'), wipe = end - 7 / 30, runner = 'qiSkirm:1';
      const P0 = [mx - 14, mz - 24], P1 = [mx - 4, mz - 13];
      return t => { const k = smooth(ST.footMeet, wipe, t), w = BATTLE.where(runner, Math.min(t, end)), past = smooth(wipe, end, t);
        const x = lerp(P0[0], P1[0], k), z = lerp(P0[1], P1[1], k), wx = w.x - 1.2, wz = w.z - 1.1;   // (beside and behind him, at his shoulder: he fills the frame's edge as the lens goes by)
        const pos = v(lerp(x, wx, past), GY + lerp(.5, 1.1, past), lerp(z, wz, past)), look = v(lerp(mx + 2, w.x + 6, past), GY + lerp(1.3, 1.2, past), lerp(mz + 18, w.z + 4, past));
        return { pos, look, fov: lerp(40, 46, past), roll: .02 }; }; })(),
    // IV: the hammer rounds the end of the raider line, from high behind Qi's right: the anvil holding along the left of the frame, the troops
    // coming round the right block's end behind it
    round: highWide('round', [-24, 32, 82], [-20, 30, 78], [14, 0, 24], [14, 0, 22], { fov: 46 }),
    // the hammer in their rear with the anvil holding, from high behind the raiders' right
    strikeWide: highWide('strikeWide', [52, 30, 58], [48, 28, 55], [4, 0, 8], [4, 0, 8], { fov: 46 }),
    // the raider blocks break: from behind the Qi line, the lens on the middle of the raiders still on their feet as they turn and run
    // the raider blocks break: from high over their rear, the men running for the back corners, the anvil and the hammer standing on the field
    rout: (() => { const m0 = midOf(BATTLE, RD_INF, ST.rout); return t => { const m = midOf(BATTLE, RD_INF, t), s = t - ST.rout; return { pos: v(m0[0] + 34 + .8 * s, GY + 14, m0[1] - 34), look: v(m[0] + 6, GY + 1.2, m[1]), fov: 44, roll: 0 }; }; })(),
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
    CAMS.cavMeet = t => { const q = PQ.sample(warp(t)), k = u(t, 'cavMeet'); return { pos: v(q.x - fx * 4.5 * hY - rx * 1.48 * hY, GY + (1.03 - .13 * k) * hY, q.z - fz * 4.5 * hY - rz * 1.48 * hY), look: v(A0.x + rx * (lane * .5 + .68 * hY), GY + .48 * hY, A0.z + rz * (lane * .5 + .68 * hY)), fov: lerp(21, 17.5, k / 1.0), roll: 0 }; };
    // face6: the raider's face from ahead, 2.5 of his heights off at a quarter of one, travelling with him: his board comes up
    CAMS.joustFace = t => { const r = PR.sample(warp(t)), k = u(t, 'joustFace'), gx = -Math.sin(r.yaw), gz = -Math.cos(r.yaw), sx = -gz, sz = gx; return { pos: v(r.x + gx * (2.52 - .39 * k) * RM.head - sx * .48 * RM.head, GY + .24 * RM.head, r.z + gz * (2.52 - .39 * k) * RM.head - sz * .48 * RM.head), look: v(r.x, GY + .55 * RM.head, r.z), fov: 36, roll: 0 }; };
    // pass6: over the striker's shoulder at the blow, kicked by it (impactCam)
    CAMS.joust = impactCam(t => { const q = PQ.sample(warp(t)); return { pos: v(q.x - fx * 1.19 * hY - rx * .44 * hY, GY + QM.shoulders + .08, q.z - fz * 1.19 * hY - rz * .44 * hY), look: v(q.x + fx * .77 * hY + rx * .6 * lane, GY + RM.chest - .1, q.z + fz * .77 * hY + rz * .6 * lane), fov: 40, roll: 0 }; }, rideImpacts.joust ?? []);
    // fall6: low at the fall, on the far side of his lane from the striker, his horse running on out of the frame
    const sp = joust.spot; CAMS.unseat = impactCam(t => { const k = u(t, 'unseat'); return { pos: v(sp[0] - fx * (.6 - .4 * k) + rx * 2.1 * RM.head, GY + .19 * RM.head, sp[1] - fz * (.6 - .4 * k) + rz * 2.1 * RM.head), look: v(sp[0] - fx * .6, GY + .34 * RM.head, sp[1] - fz * .6), fov: 42, roll: 0 }; }, rideImpacts.fall ?? []);
  }
  // III: among them (9:58.00-9:58.37): four or five of the bands at the middle distance, the anvil a band behind; from the snow's open side (north)
  // (round 05, critic 2's U3: the first volley comes down on the right raider block, at a man's height on the raiders' face side (west of them), the line
  // to the men it hits kept clear (clearCam's sight); it held the raider horse standing, a statue troop from 7.5 m up)
  { const vol = BATTLE.arrows.filter(a => String(a.by).startsWith('qiArch2') && a.t0 < ST.rdCav && a.hitAt && a.to), hit = vol.filter(a => a.into === 'body' && a.who), at = vol.length ? [vol.reduce((q, a) => q + a.to[0], 0) / vol.length, vol.reduce((q, a) => q + a.to[2], 0) / vol.length] : [FIELD.rdInf3[0], FIELD.rdInf3[1]];
    CAMS.rdCav = clearCam(at, ST.rdCav, endOf('rdCav'), { dists: [6.5, 8, 10], prefer: 180, spread: 70, h: 1.7, up: 1.3, fov: 44, push: .4, sight: { skip: hit.map(a => a.who) } }); }
  CAMS.mass = pairCam(ST.mass, endOf('mass'), FIELD.skirmMeet, { dists: [6.5, 8, 9.5], h: 1.3, up: 1.15, prefer: -90, spread: 60, push: .9 });   // (pushing in at 0.9 m/s: at 0.2 it read as a locked lens, check-film-camera; the user's rule of 21:00: a wide moves)
  /**
   * A close fight's own lens: the sword-fight test's two-shot (square to the line on the striker's sword side, 4.6-6.2 m off, low), clear of
   * every copy and with a clear line to the pair over [from, to] (clearSpot's sight), both faces sharp (twoSharp), the blows' kick and
   * punch-in by a fight's tiers (impactCam, fightTier).
   */
  const fightCam = (id, from, to, { h = .8, up = 1.2, fov = 38, spread = 15, dists = [4.8, 5.4, 6.0] } = {}) => {   // (within 15 degrees of square, as swordFightMoves.js's pair(): at 45 the lens stood behind a shoulder and the two read as one body, the lead's note of 03:15)
    const b = fights.built[id], P = fights.place(id, b.T1), byQ = b.after.who === 'r', f = byQ ? P.line : [-P.line[0], -P.line[1]], back = [-f[0], -f[1]], right = [-f[1], f[0]];
    const dir = [back[0] * Math.sin(.17) + right[0] * Math.cos(.17), back[1] * Math.sin(.17) + right[1] * Math.cos(.17)], prefer = Math.atan2(dir[1], dir[0]) * 180 / PI;
    let c = clearCam(P.mid, from, to, { dists, prefer, spread, h, up, fov, push: .15, sight: { skip: [b.fg.q, b.fg.r] } });
    // (a man within 2.2 m of the lens fills the frame with his back: check-film-crowdcam's rule, and round 03's F3, a Qi man of the anvil's flank 1.6 m off the lens, a dark wedge over a third of the frame)
    const worse = sp => sp.blocked + Math.max(0, 2.2 - sp.clear);
    // (then further round, a step at a time, until no man comes within 2.2 m: as square as the ground allows)
    // (square on the other side of the pair before further round)
    for (const [sp, pf] of [[15, prefer + 180], [30, prefer], [30, prefer + 180], [60, prefer], [60, prefer + 180], [110, prefer]]) { if (c.spot.blocked <= .25 && c.spot.clear >= 2.2) break; const c2 = clearCam(P.mid, from, to, { dists: [4.8, 5.6, 6.4, 7.2], prefer: pf, spread: sp, h, up, fov, push: .15, sight: { skip: [b.fg.q, b.fg.r] } }); if (worse(c2.spot) < worse(c.spot)) c = c2; }
    const raw = t => { const o = c(t), pl = fights.place(id, Math.min(t, b.T2)), m = pl.mid; o.look.set(m[0], GY + up, m[1]); return o; };
    // (both faces sharp, read from the fight's own performance at t: the figures are posed after the lens is asked, so their heads are a frame stale)
    const headOf = side => t => { const pl = fights.place(id, t), w = side === 'q' ? pl.q : pl.r; return v(w.x, GY + 1.75, w.z); };
    const cam = impactCam(twoSharp(raw, headOf('q'), headOf('r')), impacts ?? [], { tier: fightTier });
    cam.spot = c.spot; return cam;
  };
  if (fights) {
    const [, F2, F3] = ['F1', 'F2', 'F3'].map(id => fights.built[id].fg), t2 = F2.t0 - .1, t3 = F3.t0 - .1;
    const c1 = fightCam('F1', ST.fights, t2), c2b = fightCam('F2', t2, t3), c3b = fightCam('F3', t3, endOf('fights'));
    // (round 04, critic 1's F11, the camera kit's fight cutting: the whips between fights the kit's `fightWhip` (6 frames); and the blow that decides
    // each fight in a shot of its own, 10 frames before it, past the striker's sword shoulder at the struck man's face (2.5 m behind him and a long lens: check-film-crowdcam keeps 2.2 m from every body) (SWORD_FIGHT.md: "one blow in one
    // shot, filmed past the attacker's sword shoulder at the struck man's face"; the sword test's over-the-shoulder), kicked by it (impactCam)
    const c2 = fightWhip(c2b, { at: t2, pan: -50 }), c3 = fightWhip(c3b, { at: t3, pan: 50 });
    const over = id => { const b = fights.built[id], byQ = b.after.who === 'r', T2 = b.T2;
      // (behind his shoulder, 2.5-3.2 m back and 2.2-2.5 m aside, on whichever side no man of the battle comes within 2.6 m of the lens over the shot: the
      // first such of these, or the clearest. Hold b3: 1.5 m aside his head stood 7 degrees from the struck man's face and covered it; 2.5 m aside at
      // 2.8 m back puts them 10 degrees apart, his head and shoulder at the frame's side and the face near its middle)
      const lensAt = ([bk, sd], t) => { const pl = fights.place(id, Math.min(t, T2)), S = byQ ? pl.q : pl.r, V = byQ ? pl.r : pl.q, dx = V.x - S.x, dz = V.z - S.z, n = Math.hypot(dx, dz) || 1, fx = dx / n, fz = dz / n; return [S.x - fx * bk - fz * sd, S.z - fz * bk + fx * sd]; };
      const near = c => { let m = Infinity; for (let t = T2 - 10 / 30; t < T2 + .5; t += .1) { const L = lensAt(c, t); for (const x of BATTLE.men) { if (x.id === b.fg.q || x.id === b.fg.r) continue; const w = BATTLE.where(x.idx, t); m = Math.min(m, Math.hypot(w.x - L[0], w.z - L[1])); } } return m; };
      const CANDS = [[2.8, 2.5], [2.8, -2.5], [3.2, 2.2], [3.2, -2.2], [2.5, 2.2], [2.5, -2.2]].map(c => ({ c, m: near(c) })), PICK = (CANDS.find(o => o.m >= 2.6) ?? CANDS.reduce((a, o) => (o.m > a.m ? o : a))).c, [BK, SDW] = PICK;
      return impactCam(t => { const pl = fights.place(id, Math.min(t, T2)), S = byQ ? pl.q : pl.r, V = byQ ? pl.r : pl.q, dx = V.x - S.x, dz = V.z - S.z, n = Math.hypot(dx, dz) || 1, fx = dx / n, fz = dz / n, rx = -fz, rz = fx, SD = Math.sign(SDW);
        const pos = v(S.x - fx * BK + rx * SDW, GY + 2.1, S.z - fz * BK + rz * SDW), look = v(V.x + (S.x - V.x) * .15, GY + 1.5, V.z + (S.z - V.z) * .15); return { pos, look, fov: 30, roll: .02 * SD, lens: { focus: pos.distanceTo(look) } }; }, impacts ?? [], { tier: fightTier }); };   // (his shoulder and head at the frame's edge, over them the struck man's face)
    const D = ['F1', 'F2', 'F3'].map(id => fights.built[id].T2 - 10 / 30), O = ['F1', 'F2', 'F3'].map(over);
    CAMS.fights = t => (t < t2 ? (t < D[0] ? c1(t) : O[0](t)) : t < t3 ? (t < D[1] ? c2(t) : O[1](t)) : (t < D[2] ? c3(t) : O[2](t))); CAMS.fights.parts = [c1, c2b, c3b]; CAMS.fights.overs = D;
  } else CAMS.fights = pairCam(ST.fights, endOf('fights'), FIELD.skirmMeet, { dists: [4.2, 5.2], h: .75, prefer: -90 });
  // the archers loose (ARCHERY: the three close ones are createArcher figures), from their open side at their height
  CAMS.archers = (() => { const s = BATTLE.men.filter(m => m.unit === 'qiArch2' && m.row === 0); const w = archersAt ?? BATTLE.where(s[4].idx, ST.archers); return t => { const k = t - ST.archers; return { pos: v(w.x + 4.2 - .35 * k, GY + .9, w.z + 2.6), look: v(w.x - .5, GY + 1.5, w.z - .8), fov: 40, roll: -.03 }; }; })();
  // ... and the men they strike in the outer raider block (the volley's arrows arriving), from clear ground
  CAMS.struck = (() => { const hits = BATTLE.arrows.filter(a => a.into === 'body' && a.hitAt > ST.struck && a.hitAt < endOf('struck')).sort((p, q) => p.hitAt - q.hitAt); const a = hits[0] ?? BATTLE.arrows.find(q => q.hitAt > ST.struck) ?? BATTLE.arrows[0], w = BATTLE.where(a.who ?? a.by, a.hitAt), b2 = hits[1] && BATTLE.where(hits[1].who, hits[1].hitAt), at = b2 && Math.hypot(b2.x - w.x, b2.z - w.z) < 6 ? [(w.x + b2.x) / 2, (w.z + b2.z) / 2] : [w.x, w.z];
    // (round 05, critic 2's U3: its two hits were behind the raiders nearer the lens; the line to them is kept clear (clearCam's sight), the lens a little higher)
    return clearCam(at, ST.struck, endOf('struck'), { dists: [5.5, 7, 8.5], prefer: 150, spread: 120, h: 2.0, up: 1.3, fov: 40, push: .3, sight: { skip: hits.slice(0, 2).map(q => q.who) } }); })();
  // a raider at the back of the right block turns to the riders at his back (FACIAL_ACTING, BODY_ACTING): from behind the block, at his face
  // (north-east of him: the hammer comes down from the south-east and passes 5-7 m off the lens)
  // the raider who turns: the lens behind the rear rank's end, where he will look (toward the riders), a little to the open side,
  // at his face's height: his back first, then his head and his body come round into it (FACIAL_ACTING: a face that reads)
  CAMS.turn = (() => { const w = turner ?? { x: 7, z: 30 }, r = riders ?? { x: w.x + 20, z: w.z + 3 }, d0 = Math.hypot(r.x - w.x, r.z - w.z) || 1, bx = (r.x - w.x) / d0 + 1.6, bz = (r.z - w.z) / d0, d = Math.hypot(bx, bz) || 1, ux = bx / d, uz = bz / d;   // (round 04: toward the riders but mostly behind the rank, east: in the rank's own line the lens stood 1.1 m from his neighbour)
    return t => { const k = Math.min(1, Math.max(0, (t - ST.turn) / 1.9)), dist = 3.1 - .45 * k, side = .8, pos = v(w.x + ux * dist - uz * side, GY + 1.62, w.z + uz * dist + ux * side), look = v(w.x, GY + 1.72, w.z); return { pos, look, fov: 32, roll: .015, lens: { focus: pos.distanceTo(look) } }; }; })();   // (focused on his head by its distance: b3's first frame was his hood's back out of focus)
  // down, and his horse runs on (act IV down4): low where he lies, from clear ground (nobody of the troops behind him passes the lens)
  if (chase?.spot) CAMS.chaseDown = clearCam(chase.spot, ST.chaseDown, endOf('chaseDown'), { dists: [4.6, 5.6, 6.8], prefer: chase.prefer ?? null, spread: 110, h: .6, up: .55, fov: 42, push: .55 });
  else CAMS.chaseDown = CAMS.driven;
  // IV: the wheel (act V wheel4): a still lens outside the turn, at 0.42 of a rider's height, panning with the troop's open end as it comes round
  CAMS.wheel = (() => { const t0 = ST.wheel, t1 = endOf('wheel'), a = BATTLE.horseOf(LEAD.wheel, t0), b = BATTLE.horseOf(LEAD.wheel, t1), m = [(a.x + b.x) / 2, (a.z + b.z) / 2], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, out = [-dz / L, dx / L];   // (outside: to the troop's right as it turns left)
    const P = [m[0] + out[0] * 13, m[1] + out[1] * 13]; return t => { const s = BATTLE.horseOf(LEAD.wheel, t); return { pos: v(P[0], GY + .42 * QM.head, P[1]), look: v(lerp(s.x, m[0], .25), GY + .45 * QM.head, lerp(s.z, m[1], .25)), fov: 42, roll: 0 }; }; })();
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
      const ok = all.filter(o => o.blocked === 0 && o.near >= 1.9).sort((A, Bq) => A.y - Bq.y || Math.abs(A.phi - 30 * away) - Math.abs(Bq.phi - 30 * away) || A.d - Bq.d);
      return ok[0] ?? all.sort((A, Bq) => A.blocked - Bq.blocked || Bq.near - A.near)[0]; })() : null;
    const base = pick ? t => { const k = Math.max(0, t - ST.strike), dd = pick.d - .4 * k; return { pos: v(w.x + Math.cos(pick.a) * dd, GY + pick.y, w.z + Math.sin(pick.a) * dd), look: v(w.x + hx / hn * .6, GY + 1.85, w.z + hz / hn * .6), fov: 40, roll: 0 }; }
      : t => { const k = Math.max(0, t - ST.strike); return { pos: v(w.x + along[0] * (6.2 - .4 * k) + hx / hn * .8, GY + 5.0, w.z + along[1] * (6.2 - .4 * k) + hz / hn * .8), look: v(w.x + hx / hn * .6, GY + 1.85, w.z + hz / hn * .6), fov: 40, roll: 0 }; };
    base.spot = pick ? { pos: [w.x + Math.cos(pick.a) * pick.d, w.z + Math.sin(pick.a) * pick.d], clear: +pick.near.toFixed(2), blocked: pick.blocked, overHeads: true, phi: pick.phi, up: pick.y } : { pos: [w.x + along[0] * 5.5, w.z + along[1] * 5.5], clear: 0, blocked: 0, overHeads: true };
    CAMS.strike = impactCam(t => { const o = base(warp(t)); return { ...o, lens: { focus: o.pos.distanceTo(v(w.x, GY + 1.6, w.z)) } }; }, rideImpacts.cut ?? []); CAMS.strike.spot = base.spot; CAMS.strike.blow = c;
    const bw = SB.bowl, wb = bw ? (strikeAt?.bowl ?? BATTLE.where(bw.to, bw.t)) : { x: w.x, z: w.z + 4 }, hb = bw ? BATTLE.horseOf(bw.by, bw.t - .5) : { x: wb.x + 6, z: wb.z }, fb = Math.atan2(hb.z - wb.z, hb.x - wb.x) * 180 / PI;
    // bowled over (bowl8): on his side away from the horse's lane, a little toward where it comes from, a metre up, looking at him with the horse
    // beyond him (on the lane's side the horse's flank filled the frame: hold b1's frames)
    // (as the cut's: along his rank over its heads and its riders', 7 m off and 5 m up on the side the horse does not come from, the man and the horse's shoulder throwing
    // him in the frame; a lens at a man's height stood in the rank's backs or under the passing horses, 1.25 m clear at best: the study, hold b1)
    const rkB = bw ? (() => { const a = BATTLE.where(bw.to, bw.t), mates = BATTLE.men.filter(m => m.unit === BATTLE.men[bw.to].unit && m.row === BATTLE.men[bw.to].row && m.id !== BATTLE.men[bw.to].id).map(m => BATTLE.where(m.idx, bw.t)); let best = null; for (const q of mates) { const d = Math.hypot(q.x - a.x, q.z - a.z); if (d > .5 && (!best || d < best.d)) best = { d, dir: [(q.x - a.x) / d, (q.z - a.z) / d] }; } return best?.dir ?? [0, 1]; })() : [0, 1];
    const alB = (rkB[0] * (hb.x - wb.x) + rkB[1] * (hb.z - wb.z)) > 0 ? [-rkB[0], -rkB[1]] : rkB, hxB = hb.x - wb.x, hzB = hb.z - wb.z, hnB = Math.hypot(hxB, hzB) || 1;
    const bb = t => { const k = Math.max(0, t - ST.strikeBowl); return { pos: v(wb.x + alB[0] * (7 - .4 * k) + hxB / hnB * 1.2, GY + 5.0, wb.z + alB[1] * (7 - .4 * k) + hzB / hnB * 1.2), look: v(wb.x + hxB / hnB * .4, GY + 1.3, wb.z + hzB / hnB * .4), fov: 42, roll: 0 }; }; bb.spot = { pos: [wb.x + alB[0] * 6, wb.z + alB[1] * 6], clear: 0, blocked: 0, overHeads: true };
    CAMS.strikeBowl = impactCam(t => { const o = bb(warp(t)); return { ...o, lens: { focus: o.pos.distanceTo(v(wb.x, GY + 1.2, wb.z)) } }; }, rideImpacts.bowl ?? []); CAMS.strikeBowl.spot = bb.spot; CAMS.strikeBowl.blow = bw; }
  // pulled up among them (act II's rear, act VIII held5): low beside the horse where it stands, on the clearer side, a third of a horse's height up;
  // its line to the horse kept clear, 4.6 m up over the heads near it, 8-11 m off (round 05: at a third of a horse's height c1's frames had a Qi man's back over the whole frame)
  { const RR = rearOf(BATTLE); if (RR) { const hY = QM.head, rt = [-RR.fwd[1], RR.fwd[0]], want = (s) => Math.atan2(RR.fwd[1] * 1.68 + s * rt[1] * 1.35, RR.fwd[0] * 1.68 + s * rt[0] * 1.35) * 180 / PI;
      const a = clearCam(RR.stop, ST.rear, endOf('rear'), { dists: [8, 9.5, 11], prefer: want(1), spread: 90, h: 4.6, up: .62 * hY, fov: 40, push: .6, sight: { skip: [RR.id] } }), b = clearCam(RR.stop, ST.rear, endOf('rear'), { dists: [8, 9.5, 11], prefer: want(-1), spread: 90, h: 4.6, up: .62 * hY, fov: 40, push: .6, sight: { skip: [RR.id] } }), c = a.spot.clear >= b.spot.clear ? a : b;
      CAMS.rear = Object.assign(t => ({ ...c(t), roll: 0 }), { spot: c.spot, rider: RR.id }); } else CAMS.rear = CAMS.strikeWide; }
  // the end: a crash push-in of 6 frames onto Haldor, held (FR 10:57.20-10:58.70)
  CAMS.end = (() => { const hold = leaderCam(haldorAt, EAST, { d: 2.6, h: 1.55, up: 1.62, side: .3, fov: 30, rate: .12, from: ST.end + .2 }), wide = leaderCam(haldorAt, EAST, { d: 6.5, h: 1.2, up: 1.4, side: .25, fov: 36, rate: 0, from: ST.end }); return t => { const k = smooth(ST.end, ST.end + .2, t), a = wide(t), b = hold(t); return { pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: lerp(a.fov, b.fov, k), roll: 0 }; }; })();
  return CAMS;
}
