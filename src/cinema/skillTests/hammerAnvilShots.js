// The lenses of The Hammer and Anvil (film/guides/tests/ARMY_RUSH_BATTLE/ANNOTATED_STORY.md, sections 2.6, 4 and 5.4),
// apart from the film's set and cast, so the same numbers are read by the film (hammerAnvilFilm.js, in a browser) and by
// film/guides/tests/ARMY_RUSH_BATTLE/study-hammer-anvil.mjs (no browser). Forked from armyRushBattleMoves.js: the lenses
// the plan marks `keep` are that file's (the horse test's lenses on the battle's own tracks, the views over the hammer);
// the rest are the plan's: R5's band (five across one depth band, the lens on their south side), the big views by
// cineCrowdShots (turningWide, overTheMass), the volley's sky. Lenses that are solved on posed figures (frameFor: Haldor,
// the chief, the peek, the whip onto the rout's face) and the close fights' (the sword-fight test's own) are made in the film.
import * as T from 'three';
import * as AB from '../cineArmyBattle.js';
import * as CS from '../cineCrowdShots.js';
import { travelCam as besideTrack } from '../cineShots.js';
import { impactCam } from '../cineCamera.js';
import * as R from '../cineRide.js';
import { CHASE, chasePasses } from './hammerAnvilChase.js';
import { passesOf } from './hammerAnvilJoust.js';
import { clashPasses } from './hammerAnvilClash.js';
import { duelScripted } from './hammerAnvilDuels.js';
import { T as ST, endOf, shotOf } from './hammerAnvilStory.js';
import { makeBattle, FIELD, PT, RD_INF, QI_CAV } from './hammerAnvilPlan.js';

const PI = Math.PI, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const EAST = -PI / 2, WEST = PI / 2;

// ------------------------------------------------------------------ R5: the five on one band (the plan's 2.6)
export const D2R = PI / 180;
/** Where a lens stands: `D` m from the band's middle M [x, z] on bearing `beta` (degrees clockwise from north). */
export const lensAt = (M, beta, D) => [M[0] + D * Math.sin(beta * D2R), M[1] - D * Math.cos(beta * D2R)];
/** A mark on the band: s metres along it (+ is screen right), d metres off it (+ is away from the lens). */
export const markOf = (M, beta) => (s, d = 0) => [M[0] - s * Math.cos(beta * D2R) - d * Math.sin(beta * D2R), M[1] - s * Math.sin(beta * D2R) + d * Math.cos(beta * D2R)];
/** A figure's yaw for a bearing (east is -PI / 2, west PI / 2). */
export const yawOf = b => AB.yawOf(Math.sin(b * D2R), -Math.cos(b * D2R));
/** The bearing (degrees) from a place to another. */
export const bearingTo = (from, to) => (Math.atan2(to[0] - from[0], -(to[1] - from[1])) / D2R + 360) % 360;
/**
 * The bands of the set pieces (the plan's 5.4): M (the band's middle), beta (the lens's bearing from it), D (its distance),
 * up (its height), fov, face (the bearing the few face), marks (each [s, d]). The film stands its full figures on them.
 */
export const BANDS = {
  order: { M: [-27.5, 0], beta: 125, D: 7.4, up: .55, fov: 40, face: 90, marks: { QF1: [-2.5, -.2], QF2: [-1.3, .25], HALDOR: [0, 0], QF3: [1.35, -.25], QF4: [2.6, .15] } },
  chief: { M: [3.2, 0], beta: 222, D: 5.6, up: 1.25, fov: 40, face: 270, marks: { RF1: [-2.5, .2], RF2: [-1.25, -.15], CHIEF: [0, -.3], RF3: [1.3, .1], RF4: [2.55, -.1] } },
  stepOff: { M: [-27.9, 30.4], M1: [-25.9, 30.4], beta: 140, D: [5.4, 4.9], up: [.35, .6], fov: 40, face: 90, marks: { QF5: [-2.5, 0], QF6: [-1.25, .2], QF7: [0, -.15], QF8: [1.25, .15], QF9: [2.5, -.1] }, starts: { QF5: 10, QF6: 5, QF7: 2, QF8: 7, QF9: 13 } },
  archersReady: { M: [-49.5, 26.3], beta: 150, D: 6.0, up: .7, fov: 42, marks: { CAP: [-2.6, -.25], AR1: [-1.3, 0], AR2: [-.1, .15], AR3: [1.15, -.05], AR4: [2.35, .1] } },
  firstVolley: { M: [-49.5, 26.3], beta: 142, D: 5.0, up: 1.45, fov: 42   /* (the plan's 34: the captain and the fourth archer were cut by the frame's edges at the release) */ },
  anvilMarch: { M: [-16.2, 30.4], M1: [-11.7, 30.4], beta: 106, D: 5.8, up: 1.15, fov: 38, face: 90, marks: { QF5: [-2.4, .1], QF6: [-1.2, -.1], QF7: [0, .15], QF8: [1.2, -.15], QF9: [2.4, 0] } },
  volleyLands: { M: [12.2, 30.7], beta: 222, D: 5.2, up: [1.0, 1.25], fov: 42, face: 270, marks: { RF9: [-2.5, .1], RF8: [-1.25, -.1], RF7: [0, 0], RF6: [1.25, .15], RF5: [2.5, -.1] } },
  archersOrder: { M: [-29.9, 26.3], beta: 128, D: 5.6, up: 1.5, fov: 38, marks: { CAP: [-2.6, -.2], AR1: [-1.3, .1], AR2: [-.05, -.1], AR3: [1.2, .05], AR4: [2.4, -.05] } },
  volley2Lands: { M: [12.0, -21.3], beta: 218, D: 5.4, up: [1.05, 1.4], fov: 40, face: 270, marks: { RF10: [-2.5, .1], RF11: [-1.25, -.1], RF12: [0, .05], RF13: [1.25, -.15], RF14: [2.5, .1] } },
  turner: { M: [8.7, 28.0], beta: 135, D: [5.2, 4.7], up: 1.62, fov: 36, face: 285, marks: { RF4: [-2.5, 0], RF1: [-1.25, .1], TURNER: [0, -.15], RF2: [1.2, .1], RF3: [2.4, -.05] } },
  haldorEnd: { M: [10.5, 13], beta: 130, D: [5.2, 4.6], up: 1.5, fov: 40, face: 90, marks: { QF1: [-2.4, .1], QF2: [-1.2, -.1], HALDOR: [0, 0], QF3: [1.3, .15], QF4: [2.5, -.1] } },
};
/** A band's marks in the world: { NAME: { x, z, yaw } } (yaw from the band's `face`; a band that moves is read at k 0..1 of its way). */
export const bandMarks = (band, k = 0) => { const M = band.M1 ? [lerp(band.M[0], band.M1[0], k), lerp(band.M[1], band.M1[1], k)] : band.M, mk = markOf(M, band.beta); return Object.fromEntries(Object.entries(band.marks ?? {}).map(([name, [s, d]]) => { const [x, z] = mk(s, d); return [name, { x, z, ...(band.face !== undefined ? { yaw: yawOf(band.face) } : {}) }]; })); };

// ------------------------------------------------------------------ the battle, played once, as the film scripts it
/** The engine's script (the plan's 2.3): the champions' pass, the two riders cut down as the troops ride through each other, the rider shot from his saddle; the five pairs of the south wing. */
export const battleScript = () => ({ scripted: duelScripted(), passes: [...passesOf(), ...clashPasses(), ...chasePasses()] });
export const playBattle = (hidden = []) => makeBattle({ ...battleScript(), hidden });

// ------------------------------------------------------------------ what the lenses and the set pieces are built on
/**
 * The hammer's two blows the lens comes close to (HORSE_RIDING S12): the cut from the saddle, the battle's first blade from a saddle
 * into a man of a raider block's rear two ranks inside S41 (at least 8 frames into it, so the wind-up is seen), and the next mounted
 * blow on those ranks, on another man, inside S42: whatever the engine calls it, it is staged as the horse's shoulder. -> { cut, bowl }
 */
export const strikeBlows = B => { const mounted = B.blows.filter(b => b.mounted && B.men[b.to].kind !== 'horse').sort((p, q) => p.t - q.t), row = b => B.men[b.to].row;
  const cut = mounted.find(b => b.on === 'body' && row(b) >= 4 && b.t >= ST.saddleCut + 8 / 30 && b.t < endOf('saddleCut') - .1) ?? mounted.find(b => b.on === 'body' && b.t >= ST.saddleCut);
  // (the builder: with the film's passes scripted no rear-rank blow falls 3 to 8 frames into S42 while the cut is 12 to 20 frames into S41 (tools/tune-wheel.mjs): the next rider's
  // blow on another man of those ranks, half a second or more after the cut, is STAGED on S42's frame 4: `bowlAt`, and `bowlDelay` s the rider's track is read late)
  const bowl = mounted.find(b => row(b) >= 4 && b.t >= (cut?.t ?? ST.saddleCut) + .5 && b.t < endOf('bowl') - .3 && b.to !== cut?.to && b.by !== cut?.by) ?? mounted.find(b => b.t > (cut?.t ?? 0) + .3 && b.to !== cut?.to);
  const bowlAt = Math.round((ST.bowl + 4 / 30) * 30) / 30;
  return { cut, bowl, bowlAt, bowlDelay: bowl ? bowlAt - bowl.t : 0 }; };
/** THE SOUTH BLOCK'S ROUT AS THE CROWD TEST DRAWS ONE (cineCrowdShots.fleeing, its S7): its living men from where the block stood when it broke. -> { list(t), mass(t) -> { x, z, dir }, ids (Set), dir } */
export const routOf = (B, GY = 3) => { const unit = B.units.find(u => u.id === 'rdInf3'), dn = new Map(B.downs.map(d => [d.id, d.t])), from = PT.rout, to = [49, 89];
  const ids = new Set(B.men.filter(m => m.unit === 'rdInf3' && !((dn.get(m.id) ?? Infinity) < from + .5)).map(m => m.id));
  let x = 0, z = 0; for (const id of ids) { const w = B.where(id, from); x += w.x; z += w.z; } x /= ids.size || 1; z /= ids.size || 1;
  const d = [to[0] - x, to[1] - z], n = Math.hypot(...d) || 1, dir = [d[0] / n, d[1] / n], slots = unit.slots.filter(s => ids.has(s.id)), depth = Math.max(0, ...slots.map(s => s.back ?? 0));
  const U = { ...unit, facing: dir, slots }, atF = [x + dir[0] * depth / 2, z + dir[1] * depth / 2];
  const list = t => CS.fleeing(U, t, { from: from - 1, at: atF, fan: .6, speed: [5.6, 6.4], y: GY });
  const mass = t => { const l = list(t); let mx = 0, mz = 0; for (const f of l) { mx += f.x; mz += f.z; } return { x: mx / (l.length || 1), z: mz / (l.length || 1), dir }; };
  return { list, mass, ids, dir }; };
/**
 * The rider of the hammer pulled up to a rear among the broken raiders (HORSE_RIDING S5's stop and rear, S12's held5): a rider of either troop riding
 * at 5 m/s or more at the start of S43 who strikes nobody from 0.3 s before it to its end, the nearest such to the cut. His route: his own track to
 * 0.3 s before the shot, then a hard stop on sliding hinds in about half a second, the forelegs up 9 frames after he stands, held 16 and down 7.
 * -> { id, keys, skids, rears, stop: [x, z], fwd: [fx, fz] } | null. `skip`: riders a set piece already has.
 */
export const rearOf = (B, { skip = [], n = 0 } = {}) => { const t0 = ST.pullUp - .3, t1 = endOf('pullUp'), SB = strikeBlows(B), at = SB.cut ? B.where(SB.cut.to, SB.cut.t) : { x: 8, z: 20 };
  const c = B.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse' && !skip.includes(m.id)).map(m => { for (let t = t0 - 1.4; t <= t1 + .2; t += .1) if (!B.horseOf(m.idx, t).ridden) return null; const h = B.horseOf(m.idx, t0); if (h.speed < 5 || B.blowsBy(m.idx).some(b => b.t > t0 - .3 && b.t < t1 + .3)) return null; return { m, h, d: Math.hypot(h.x - at.x, h.z - at.z) }; }).filter(Boolean).sort((p, q) => p.d - q.d)[n];
  if (!c) return null; const { m, h } = c, f = [-Math.sin(h.yaw), -Math.cos(h.yaw)], run = h.speed * .3, stopAt = t0 + .55, stand = [h.x + f[0] * run, h.z + f[1] * run];
  const keys = []; for (let t = t0 - 1.4; t < t0 - 1e-6; t += .2) { const w = B.horseOf(m.idx, t); keys.push([+t.toFixed(3), w.x, w.z]); }
  keys.push([+t0.toFixed(3), h.x, h.z], [+stopAt.toFixed(3), stand[0], stand[1], { stop: true }], [+(t1 + 1.2).toFixed(3), stand[0], stand[1]]);
  return { id: m.id, keys, skids: [[t0 + .05, stopAt]], rears: [{ at: stopAt + 3 / 30, up: 9, hold: 16, down: 7 }], stop: stand, fwd: f, stopAt }; };
/**
 * S17's read-ahead (the builder): the plan has the hammer "at 11.9 to 14.1 m/s" through S17, which was its leading file; the far end of the front rank is at 9 to 10 m/s on the
 * shot's first frames, a canter (a horse of 1.42 gallops from about 11.7 m/s). In that one shot the riders (full mounts, copies and the lens) are read this long ahead
 * on their own tracks, where every horse of the front rank gallops.
 */
export const CHARGE_LEAD = .7;
/** The raider who turns (S39): the man of the rear rank the hammer's first cut from the saddle will strike (strikeBlows). */
export const turnerOf = B => { const c = strikeBlows(B).cut; return c ? B.men[c.to].id : 'rdInf3:61'; };
/** A unit's rider at one end of a rank (end: 'right' | 'left' of the way it faces; row 0 is the front). */
export const endRider = (B, unit, { row = 0, end = 'right' } = {}) => { const ms = B.men.filter(m => m.unit === unit && m.row === row); ms.sort((a, b) => (end === 'right' ? b.right - a.right : a.right - b.right)); return ms[0]?.id; };
/** The middle of the hammer's horses as the man turns: what he turns to face. */
export const ridersAt = (B, t = ST.turner + .7) => { const ws = B.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse').map(m => B.horseOf(m.idx, t)); return { x: ws.reduce((a, w) => a + w.x, 0) / ws.length, z: ws.reduce((a, w) => a + w.z, 0) / ws.length }; };
/** The measures of a mount of a size with the cast's rider (cineRide.mountMeasure): a lens is placed from these, never metres typed for one size. */
const MEASURES = new Map(); export const MEASURE = size => { if (!MEASURES.has(size)) MEASURES.set(size, R.mountMeasure(R.createRideHorse({ name: 'measure ' + size, size }))); return MEASURES.get(size); };
/** The chief's mark (the plan's S04 band). */
export const CM = { x: bandMarks(BANDS.chief).CHIEF.x, z: bandMarks(BANDS.chief).CHIEF.z };
/** Haldor's ride (the plan's 5.5): cineRide.ridePath keys [t, x, z] (a stand is two keys at one place); the gait follows the speed. */
export const HALDOR_KEYS = [[0, -27.5, 0], [5.15, -27.5, 0], [5.70, -26.7, 0],   // S01 to S03: he stands; two steps on the order
  [8.9, -29.5, 13], [15.0, -17, 13], [31.0, -17, 13],                              // off screen: into the gap between his centre and right blocks, with the anvil
  [34.2, -3, 13], [48.0, -3, 13],                                                  // behind the charge; he watches the fight
  [51.87, 10.5, 13], [54.6, 10.5, 13]];                                            // S46: onto the field at a walk, the halt at f14
/** Where Haldor is at t (the keys, straight between them: a lens's and a few's mark). */
export const haldorAt = t => { const K = HALDOR_KEYS; if (t <= K[0][0]) return { x: K[0][1], z: K[0][2] }; for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { const k = (t - K[i][0]) / (K[i + 1][0] - K[i][0]); return { x: lerp(K[i][1], K[i + 1][1], k), z: lerp(K[i][2], K[i + 1][2], k) }; } return { x: K.at(-1)[1], z: K.at(-1)[2] }; };
/** The middle of the hammer's mounted riders and its way (the wheel's view). */
export const hammerMass = B => { const ids = B.men.filter(m => QI_CAV.includes(m.unit) && m.kind === 'horse').map(m => m.idx);
  const at = t => { let x = 0, z = 0, n = 0; for (const i of ids) { const h = B.horseOf(i, t); if (!h.ridden) continue; x += h.x; z += h.z; n++; } return n ? [x / n, z / n] : [20, 40]; };
  return t => { const p = at(t), a = at(t - .35), b = at(t + .35), dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1; return { x: p[0], z: p[1], dir: [dx / d, dz / d] }; }; };

/**
 * A band's lens (R5): from lensAt(M, beta, D), `up` m over the ground, looking at the band (s `look[0]` along it, `look[1]` m up), with a move on
 * every frame: `dolly` m/s along the band (+ is screen right; the look travels with it), D and `up` given as [first, last] go at an even rate.
 */
export const bandCam = (band, { at, len, GY = 3, look = [0, 1.35], dolly = 0, fov = band.fov, roll = 0, D = band.D, up = band.up, M = null }) => t => { const k = (t - at) / len, u = t - at, pick = a => (Array.isArray(a) ? lerp(a[0], a[1], k) : a);
  const Mid = M ? M(t) : band.M1 ? [lerp(band.M[0], band.M1[0], k), lerp(band.M[1], band.M1[1], k)] : band.M, mk = markOf(Mid, band.beta), [lx, lz] = lensAt(Mid, band.beta, pick(D)), [sx, sz] = mk(1, 0), ax = [sx - Mid[0], sz - Mid[1]], [px, pz] = mk(look[0], 0);
  return { pos: v(lx + ax[0] * dolly * u, GY + pick(up), lz + ax[1] * dolly * u), look: v(px + ax[0] * dolly * u, GY + (Array.isArray(look[1]) ? lerp(look[1][0], look[1][1], k) : look[1]), pz + ax[1] * dolly * u), fov: pick(fov), roll }; };

/** Every lens that needs no posed figure, by its shot's id (hammerAnvilStory.js CUT), each t -> { pos, look, fov, roll }. */
export function createCams(BATTLE, { GY = 3, joust = null, warp = t => t, rideImpacts = {}, chase = null, strikeAt = null, archerAt = null, anvilAt = null, landings = {}, pullUp = null, variant = {} } = {}) {
  const AA = archerAt ?? (t => BATTLE.horseOf(CHASE.archer, t)), QM = MEASURE(1.42), RM = MEASURE(1.22), len = id => endOf(id) - ST[id];
  const clearCam = (look, from, to, { dists = [3.6, 4.6, 6], prefer = null, spread = 180, h = .8, up = 1.15, fov = 38, push = .2, roll = .03, sight = null } = {}) => {
    const s = AB.clearSpot(BATTLE, { look, from, to, dists, prefer, spread, sight }), u = [look[0] - s.pos[0], look[1] - s.pos[1]], n = Math.hypot(...u) || 1;
    const cam = t => { const k = Math.min(push * (t - from), Math.max(0, s.clear - 1.6)); return { pos: v(s.pos[0] + u[0] / n * k, GY + h, s.pos[1] + u[1] / n * k), look: v(look[0], GY + up, look[1]), fov, roll }; };
    cam.spot = s; return cam; };
  const LEAD = endRider(BATTLE, 'qiCav2'), MEET = AB.firstContact(BATTLE, 'qiCav1', 'rdCav')?.at ?? [8.7, 67.9];
  const CAMS = {};
  // S01 (RB): high behind Qi's right rear, swinging 22 degrees toward the south and sinking 6 m; it never eases (CROWD S4's lens over a host standing)
  { const w = CS.turningWide({ at: 0, len: 2.7, centre: [-8, GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52], drift: [3, -4], fov: 46, roll: [-1.5, 1.5] }); CAMS.plan = Object.assign(t => CS.deepLens(w(t), v(-8, GY + 1, 20), 9), { big: true }); }
  // S05: five of the anvil step off, at the shin, the lens giving ground before them (ARCHERY S6; CAMERA S2's low dolly)
  CAMS.stepOff = bandCam(BANDS.stepOff, { at: ST.stepOff, len: len('stepOff'), GY, look: [0, [1.15, 1.3]] });
  // S06 and S07: ARCHERY S3's rank and its order, on the band of the four and their captain
  CAMS.archersReady = bandCam(BANDS.archersReady, { at: ST.archersReady, len: len('archersReady'), GY, look: [-.1, 1.35], dolly: -.5, roll: .03 });   // (a dolly of 0.5 m/s toward the west: screen left)
  CAMS.firstVolley = bandCam({ ...BANDS.archersReady, ...BANDS.firstVolley }, { at: ST.firstVolley, len: len('firstVolley'), GY, look: [-.15, 1.6], D: [5.0, 4.86], roll: -.02 });   // (a push of 0.1 m/s: waist up, faces)
  // S08: the anvil's five at the double: 5.6 m ahead of them and 1.6 m to their south, losing 0.3 m/s to them; lookUp rises so the sky over them opens
  if (anvilAt) { const base = t => besideTrack(anvilAt, { side: 1, dist: 1.6, height: 1.15, ground: GY, lookUp: lerp(1.45, 2.6, clamp((t - ST.anvilMarch) / len('anvilMarch'))), ahead: 5.6, gain: -.3, aim: 1, fov: 38, from: ST.anvilMarch })(t); CAMS.anvilMarch = base; }   // (the plan's lens. The volley is not read in it: the engine's arrows are 25 to 60 m off, a pixel thick, outside the depth of a lens that holds five men sharp: tools/probe-s08.mjs)
  // S09: the volley noses over in the sky (ARCHERY S4 `sky`): from the snow south of the flight, a pan of 28 degrees to the east, tipping down
  CAMS.volleySky = Object.assign(t => { const k = clamp((t - ST.volleySky) / (20 / 30)); return CS.deepLens({ pos: v(-4, GY + 1.3, 47), look: v(lerp(-17, 2, k), GY + lerp(12.5, 7.5, k), lerp(22, 26, k)), fov: 52, roll: lerp(-3, 0, k) * D2R }, v(-8, GY + 10, 24), 8); }, { sky: true });
  // S10: ARCHERY S4 `rain`: low and oblique to the five under their boards, creeping in 0.3 m/s; kicked by each shaft (the film's impacts)
  CAMS.volleyLands = impactCam(bandCam(BANDS.volleyLands, { at: ST.volleyLands, len: len('volleyLands'), GY, look: [0, 1.3], D: [5.2, 4.72] }), landings.first ?? []);
  // S13: HORSE S10 `closing6`, from behind the raider champion (the current film's): 4.5 of his heights behind where he is on the first frame, 1.48 to
  // the side beyond the Qi champion's lane, at his head's height falling 0.13 of it; it looks at the place of the pass 0.68 of a height across; 21 -> 17.5
  if (joust?.paths) {
    const PQ = joust.paths.q, PR = joust.paths.r, TC = joust.t, A0 = PQ.sample(TC), D0 = PR.sample(TC), fx = -Math.sin(A0.yaw), fz = -Math.cos(A0.yaw), rx = -fz, rz = fx, lane = (D0.x - A0.x) * rx + (D0.z - A0.z) * rz, hY = QM.head, u = (t, id) => t - ST[id];
    // S12: HORSE S9 `ahead4` on one rider, on his RIGHT (the sun's side): ahead of him, travelling, looking back at him on a long lens
    CAMS.champOut = besideTrack(t => PQ.sample(t), { side: 1, dist: 2.4, height: .64 * QM.head, lookUp: .56 * QM.head, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: GY, from: ST.champOut });
    { const r0 = PR.sample(ST.champsClose), g0x = -Math.sin(r0.yaw), g0z = -Math.cos(r0.yaw), s0x = -g0z, s0z = g0x, hR = RM.head, MX = (A0.x + D0.x) / 2, MZ = (A0.z + D0.z) / 2, sd = Math.sign((A0.x - D0.x) * s0x + (A0.z - D0.z) * s0z) || 1;
      CAMS.champsClose = t => { const k = u(t, 'champsClose'); return { pos: v(r0.x - g0x * 4.5 * hR + s0x * sd * 1.48 * hR, GY + (1.03 - .13 * k) * hR, r0.z - g0z * 4.5 * hR + s0z * sd * 1.48 * hR), look: v(MX - s0x * sd * .68 * hR, GY + .48 * hR, MZ - s0z * sd * .68 * hR), fov: lerp(21, 17.5, k), roll: 0 }; }; }
    // S14: HORSE S10 `face6` on his LEFT, 40 degrees off his line (the sun's side): (2.52 - .5 k) of his heights ahead, 0.3 of one up, looking at 0.6 of it, travelling with him
    CAMS.champFace = t => { const r = PR.sample(warp(t)), k = u(t, 'champFace'), gx = -Math.sin(r.yaw), gz = -Math.cos(r.yaw), lx = gz, lz = -gx, D = (2.52 - .5 * k) * RM.head, ca = Math.cos(40 * D2R), sa = Math.sin(40 * D2R);
      return { pos: v(r.x + gx * D * ca + lx * D * sa, GY + .3 * RM.head, r.z + gz * D * ca + lz * D * sa), look: v(r.x, GY + .6 * RM.head, r.z), fov: 36, roll: 0 }; };
    // S15 (the lens the plan describes, HORSE S10 `pass6` by its numbers; the film replaces it with the board's own lens, as the current film does: see the delivery)
    CAMS.champPass = impactCam(t => { const q = PQ.sample(warp(t)), rs = Math.sign(lane) || 1, sh = QM.shoulders ?? QM.chest + .3; return { pos: v(q.x - fx * 1.35 * hY - rx * rs * .85 * hY, GY + sh + .22, q.z - fz * 1.35 * hY - rz * rs * .85 * hY), look: v(q.x + fx * .77 * hY + rx * rs * (Math.abs(lane) + .25 * hY), GY + RM.chest - .1, q.z + fz * .77 * hY + rz * rs * (Math.abs(lane) + .25 * hY)), fov: 40, roll: 0 }; }, rideImpacts.joust ?? []);
    // S16: HORSE S10 `fall6` then `on6`: low, square to his lane on its south side, 2.1 of his heights off closing to 1.35 once he is down, looking 0.6 m ahead of where he lands
    const sp = joust.spot; { const south = Math.sign(rz) || 1, rgx = -fx, rgz = -fz, L = joust.land ?? (ST.champFall + .3), E = endOf('champFall');
      CAMS.champFall = impactCam(t => { const k = u(t, 'champFall'), p = smooth(L + .1, E + .2, t), D = (2.1 - .75 * p) * RM.head; return { pos: v(sp[0] + rgx * (.6 - .4 * k) + rx * south * D, GY + .19 * RM.head + .12 - .1 * p, sp[1] + rgz * (.6 - .4 * k) + rz * south * D), look: v(sp[0] + rgx * (.6 - .5 * p), GY + (.34 - .14 * p) * RM.head, sp[1] + rgz * (.6 - .5 * p)), fov: 42, roll: 0 }; }, rideImpacts.fall ?? []); }
  }
  // S17: HORSE S9 `ahead4` as the current film ended it: travelling with the south-end rider, (3.3 - .35 k) of his heights ahead and 0.22 to his outside, 0.23 up, looking 1.0 back along the rank at 0.48; 46 degrees
  CAMS.hammerCharge = t0 => { const t = t0 + CHARGE_LEAD, s = BATTLE.horseOf(LEAD, t), k = t0 - ST.hammerCharge, w = BATTLE.horseOf(LEAD, t + .4), a = BATTLE.horseOf(LEAD, t - .4), d = Math.hypot(w.x - a.x, w.z - a.z) || 1, fx = (w.x - a.x) / d, fz = (w.z - a.z) / d, rx = -fz, rz = fx, hY = QM.head;
    return { pos: v(s.x + fx * (4.0 - .35 * k) * hY + rx * .22 * hY, GY + .23 * hY, s.z + fz * (4.0 - .35 * k) * hY + rz * .22 * hY), look: v(s.x - rx * 1.5 * hY, GY + .48 * hY, s.z - rz * 1.5 * hY), fov: 50, roll: 0 }; };   // (the builder: 4.0 heights ahead, looking 1.5 along the rank, 50 degrees: at the current film's 3.3, 1.0 and 46 the rank read 0.7 s ahead had its fourth and fifth horses out of the frame)
  // S18 (RB): the two troops close (CROWD S4): it ends on the frame before the first contact
  { const w = CS.turningWide({ at: ST.cavClose, len: len('cavClose'), centre: [2.7, GY, 53.9], az: [-30, -13], r: [80, 74], h: [31, 27], drift: [0, -5], fov: 42, roll: [-2, 1.5] }); CAMS.cavClose = Object.assign(t => CS.deepLens(w(t), v(MEET[0], GY + 1, MEET[1])), { big: true }); }
  // S20: HORSE S9 `ahead4` by its numbers on the three horse-archers: (3.94 - .37 k) lengths ahead of the middle one and 0.54 of one to his RIGHT (away from the raiders), a third of a mount's top up, looking 1.04 lengths behind him at 0.52 of a rider's height; 44 degrees
  CAMS.raiderBreak = t => { const sm = q => { let x = 0, z = 0; for (const d of [-.3, -.15, 0, .15, .3]) { const p = AA(q + d); x += p.x / 5; z += p.z / 5; } return { x, z }; }, a = sm(t - .2), b = sm(t + .2), s = sm(t), dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, fx = dx / n, fz = dz / n, rx = -fz, rz = fx, k = t - ST.raiderBreak, Lb = QM.length ?? 2.9, Aa = (3.94 - .37 * k) * Lb;
    return { pos: v(s.x + fx * Aa + rx * .54 * Lb, GY + .33 * (QM.top ?? QM.head * .8), s.z + fz * Aa + rz * .54 * Lb), look: v(s.x - fx * 1.04 * Lb, GY + .52 * QM.head, s.z - fz * 1.04 * Lb), fov: 44, roll: 0 }; };
  // S21: HORSE S7 `draw3` as the current film ended it: ahead of him on his bow side, a little above his bow hand, looking 1.1 m to his right of him (his escort beyond)
  { const base = besideTrack(AA, { side: -1, dist: .9, height: QM.eyes - .35, lookUp: QM.eyes - .3, fov: 36, ahead: 4.8, aim: 1, gain: 0, ground: GY, from: ST.chaseDraw });
    CAMS.chaseDraw = t => { const c = base(t), a = AA(t - .2), b = AA(t + .2), dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1; c.look.x += -dz / n * 1.1; c.look.z += dx / n * 1.1; return c; }; }
  // S22: HORSE S8 `struck4`: beside the man struck, on the side the arrow comes from, travelling with his horse
  CAMS.chaseHit = impactCam(besideTrack(t => (chase?.victimAt ? chase.victimAt(t) : BATTLE.horseOf(CHASE.victim, t)), { side: 1, dist: 1.23 * RM.head, height: RM.chest - .65, lookUp: RM.chest - .25, fov: 40, ahead: 1.48 * RM.head, gain: 0, aim: 1, ground: GY, from: ST.chaseHit }), rideImpacts.chase ?? []);
  // S23: HORSE S8 `down4`: low, from the south, a sideways drift of 0.16 m/s
  if (chase?.spot) { const c = clearCam(chase.spot, ST.chaseDown, endOf('chaseDown'), { dists: [4.6, 5.6, 6.8], prefer: 175, spread: 50, h: .6, up: .55, fov: 42, push: .55 });
    CAMS.chaseDown = Object.assign(t => { const o = c(t), k = Math.max(0, t - ST.chaseDown), fx = o.look.x - o.pos.x, fz = o.look.z - o.pos.z, n = Math.hypot(fx, fz) || 1; o.pos.x += -fz / n * .16 * k; o.pos.z += fx / n * .16 * k; return o; }, { spot: c.spot }); }
  // S24: ARCHERY S3 `order` at the archers' second stand: a dolly of 0.4 m/s to the south (screen left from this side)
  CAMS.archersOrder = bandCam(BANDS.archersOrder, { at: ST.archersOrder, len: len('archersOrder'), GY, look: [-.1, 1.5], dolly: -.4, roll: -.02 });
  // S25: ARCHERY S4's sky and rain as CAMERA S20 films a strike from the sky: up while the volley comes (8.4 m up and 4.5 m to the west of the band, 46 degrees), down with it over 0.55 s to the five (40 degrees)
  { const B5 = BANDS.volley2Lands, hit = landings.secondHit ?? 31.15, low = bandCam(B5, { at: ST.volley2Lands, len: len('volley2Lands'), GY, look: [0, 1.3], D: [5.4, 5.1] });
    CAMS.volley2Lands = impactCam(Object.assign(t => { const c = low(t), up = 1 - smooth(hit - .95, hit - .4, t); if (up <= 0) return c; c.look.lerp(v(B5.M[0] - 1.5, GY + 2.7, B5.M[1]), up);   /* (the builder: 2.7 m up over the five, who are then along the bottom from the knee, looking up, the sky over them. The plan's point (8.4 m up, 4.5 m west) is 59 degrees up from this lens: bare sky with no board in it, and the shafts, which come from behind the lens's left shoulder at 45 m/s, are in such a frame for the last 0.2 s of their flight only; looked at where they are (edit 5) they are end-on specks 40 to 70 m off) */ c.fov = lerp(c.fov, 46, up); c.roll = lerp(0, .05, up); return c; }, { hit }), landings.second ?? []); }
  // S26 (RB): the anvil's charge and the raiders running to meet it (CROWD S4): over the south end of the gap, looking north along it; the cut comes before they touch
  { const w = CS.turningWide({ at: ST.footCharge, len: len('footCharge'), centre: [-1, GY, -2], az: [-9, 7], r: [84, 78], h: [30, 27], drift: [0, -5], fov: 40, roll: [-2, 2] }); CAMS.footCharge = Object.assign(t => CS.deepLens(w(t), v(-1, GY + 1, 0)), { big: true }); }
  // S39: the band's lens, looking at the man who will turn (behind him, where he will look), closing 0.5 m over the shot
  CAMS.turner = bandCam(BANDS.turner, { at: ST.turner, len: len('turner'), GY, look: [0, 1.7] });
  // S40 (RB): over the hammer from behind and above, gaining on it (CROWD S7): the arc is 2.6 s long in a shot of 1.5, so it never eases
  { const mass = hammerMass(BATTLE), o = CS.overTheMass(mass, { at: ST.wheel, len: 2.6, back: [24, 12], up: [18, 15], side: [12, 8], ahead: [16, 19], lookY: [1.2, 1.3], fov: 46, roll: [-6, 2], ground: GY });
    CAMS.wheel = Object.assign(t => { const c = o(t), m = mass(t); return CS.deepLens(c, v(m.x + m.dir[0] * 12, GY + 1, m.z + m.dir[1] * 12), 6); }, { big: true }); }
  // S41: HORSE S12 `cut5`: 6.6 m (closing 0.45 m/s) back along the rider's way from the man, out beyond him from the rider's lane by 1.4 times his own offset from it (1.2 m at least), 1.75 m up, looking at him; 40 degrees
  if (strikeAt?.cut) { const { w, f, side } = strikeAt.cut, r = [-f[1], f[0]], sg = Math.sign(side) || 1, out = Math.max(1.4 * Math.abs(side), 1.2) * sg;
    const base = t => { const k = Math.max(0, t - ST.saddleCut), d = 6.6 - .45 * k; return { pos: v(w.x - f[0] * d + r[0] * out, GY + 1.75, w.z - f[1] * d + r[1] * out), look: v(w.x - f[0] * .1 - r[0] * .3 * sg, GY + 1.6, w.z - f[1] * .1 - r[1] * .3 * sg), fov: 40, roll: .02 }; };
    CAMS.saddleCut = impactCam(t => base(warp(t)), rideImpacts.cut ?? []); CAMS.saddleCut.spot = { pos: [w.x - f[0] * 6.6 + r[0] * out, w.z - f[1] * 6.6 + r[1] * out], clear: 0 }; }
  // S42: HORSE S12 `bowl8`: 4.6 m back along the horse's way from the man and 3.4 m to his side away from the horse, 1.0 m up, looking 0.6 m beyond him, closing 0.4 m/s; 44 degrees
  if (strikeAt?.bowl) { const { w, f, side } = strikeAt.bowl, r = [-f[1], f[0]], sg = Math.sign(side) || 1;
    const bb = t => { const k = Math.max(0, t - ST.bowl); return { pos: v(w.x - f[0] * (4.6 - .4 * k) + r[0] * sg * 3.4, GY + 1.0, w.z - f[1] * (4.6 - .4 * k) + r[1] * sg * 3.4), look: v(w.x + f[0] * .6 + r[0] * sg * .2, GY + 1.2, w.z + f[1] * .6 + r[1] * sg * .2), fov: 44, roll: .03 }; };
    CAMS.bowl = impactCam(t => bb(warp(t)), rideImpacts.bowl ?? []); CAMS.bowl.spot = { pos: [w.x - f[0] * 4.6 + r[0] * sg * 3.4, w.z - f[1] * 4.6 + r[1] * sg * 3.4], clear: 0 }; }
  // S43: HORSE S5 `rear`'s numbers on his side toward the south-west: 1.95 of his heights off, 0.5 of one up, looking at 0.74 of it, 0.2 ahead of where he stands, closing 0.06 of a height a second; 40 degrees
  if (pullUp) { const hY = QM.head, S5 = pullUp.stop, f5 = pullUp.fwd, l0 = [f5[1], -f5[0]], sw = [-.707, .707], sd = Math.sign(l0[0] * sw[0] + l0[1] * sw[1]) || 1, l5 = [l0[0] * sd, l0[1] * sd];
    CAMS.pullUp = Object.assign(t => { const u = t - ST.pullUp; return { pos: v(S5[0] + f5[0] * .2 * hY + l5[0] * (1.95 - .06 * u) * hY, GY + .5 * hY, S5[1] + f5[1] * .2 * hY + l5[1] * (1.95 - .06 * u) * hY), look: v(S5[0] + f5[0] * .25 * hY, GY + .74 * hY, S5[1] + f5[1] * .25 * hY), fov: 40, roll: 0 }; }, { spot: { pos: [S5[0] + l5[0] * 1.95 * hY, S5[1] + l5[1] * 1.95 * hY], clear: 0 }, rider: pullUp.id }); }
  // S44 (RB): the rout seen from AHEAD of it (cineCrowdShots.overTheMass with a negative `back`): 17 to 21 m up, giving ground slower than it comes, looking back north-west over it at the field
  { const RO = routOf(BATTLE, GY), o = CS.overTheMass(RO.mass, { at: ST.rout, len: 3.2, back: [-34, -14], up: [21, 17], side: [-8, -3], ahead: [-6, -10], lookY: [1, 1.2], fov: 46, roll: [4, -3], ground: GY });
    CAMS.rout = Object.assign(t => { const m = RO.mass(t); return CS.deepLens(o(t), v(m.x, GY + 1, m.z), 7); }, { big: true, rout: RO }); }
  return CAMS;
}
