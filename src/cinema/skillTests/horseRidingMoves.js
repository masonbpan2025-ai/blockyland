// The moves and the cameras of the horse-riding skill test (film/guides/HORSE_RIDING.md), apart from its set, its cast's
// dress and its light, so the same film can be drawn two ways: by horseRidingFilm.js in a browser, and by
// film/scripts/acting-strip.mjs (film/guides/tests/HORSE_RIDING/study.mjs: box riders, no browser, every frame in
// seconds). Every horse, seat, fall and footfall comes from src/cinema/cineRide.js; the archers from cineArchery.js;
// blades and boards are measured with cineSwordFight.js (contact); the other bodies from cineActing.js; the lenses
// from cineShots.js.
//
// The horses come in with their sizes (horseRidingStory.js HORSES: who rides what). NOTHING here is typed for one size:
// each act's speed is one at which all its horses take its gait (cineRide.sharedSpeed: a big and a small horse gallop
// together only where their gallops overlap), its lanes are cineRide.passLane apart, a troop's spacing is in its
// biggest horse's lengths, a blow from the saddle is solved on the posed figures, and each lens is placed from the
// measures of the mount it frames (cineRide.mountMeasure: the ears, the saddle, the rider's chest, eyes and head).
// Distances given in metres are the riders' own (an arrow's range, a man's room), never a horse's.
//
//   createMoves({ yul, ren, troopers[8], south: { riders[6], footmen[6] }, horses: { yul, ren, troop[8], south[6] } },
//               { GY, pose, root, fault }) -> { direct, shots, cuts, times, marks, mounts, audit, events, impacts, sizes }
//   yul: the captain (a sword in handR as fig.props.weapon, shown only when he fights); ren: the archer;
//   south.riders: 0 the champion, 1 the archer who hunts, 2-5 the riders of the clash; each (and each footman) has
//   fig.props.shield in handL and a weapon in handR; pose(fig, w, t, q): how the caller poses a rigged figure;
//   root: what arrows and the mark are added to.
// The field: x runs east, +z south. FIELD is where each act happens on the set (the film puts its pole and its colours
// there); the routes are laid round those places at each act's speed.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import * as SF from '../cineSwordFight.js';
import * as R from '../cineRide.js';
import { impactCam, hitStop, travelCam } from '../cineCamera.js';
import { route as gaitRoute } from '../cineGait.js';
import { T as HT, CUT, FPS } from './horseRidingStory.js';
import { lowestBody, lowestByPart } from './bodyGround.js';

const PI = Math.PI, F = 1 / FPS;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const WEST = PI / 2, frameAt = t => Math.round(t * FPS) / FPS;
const shift = (keys, t0, dx = 0, dz = 0) => keys.map(([t, x, z, o]) => (o ? [t0 + t, x + dx, z + dz, o] : [t0 + t, x + dx, z + dz]));
/** Where each act happens on the set (x, z): its start, its meeting place, the pole the captain turns round, the line of boards. */
export const FIELD = { lineup: [-52, -3], gaits: [-66, 0], pole: [-6, 14], hunted: [-42, -14.5], archer: [-45, -14], troop: [-46, 44], joust: [1, 30], clash: [0, 17], line: [4, -54], camp: [-70, 18], hurry: [40, -30], hurryOff: [40, 54] };

export function createMoves({ yul, ren, troopers, south, horses }, { GY = 3, pose, root, fault = null }) {
  const groundAt = () => GY, events = [], impacts = [], audit = { mounts: [], troops: [], fallen: [] };
  const S = south.riders, footmen = south.footmen;
  let now = 0;                                                                     // the film time of the frame being posed
  /** Follow until T, then stand: `t` run on at its pace, braked to rest over `w` s (a lens that travelled at 2.3 m/s and stopped dead in two frames: the scout's STOP,
   *  2026-12-17; Math.min(t, T) does that). It stops where it would have at T (the brake ends w/2 after it starts, so it starts w/2 before). */
  const brake = (t, T, w = 10 * F) => { const a = T - w / 2; return t <= a ? t : t < a + w ? t - (t - a) ** 2 / (2 * w) : a + w / 2; };
  const poser = fig => q => { const { x, z, yaw, ...rest } = q; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
  /**
   * A rider off his horse, the whole body on the ground (2026-12-16, the scout's SUNK on this test: cineRide.unseat's arms hung straight down through the
   * ground as he rolled, 0.4-0.7 m for half a second, and his legs and head a few cm at rest; src/cinema/skillTests/bodyGround.js, cineRide.js is as it was):
   * posed with the fall's keys, then an arm that is under the ground goes toward the fold across the chest the fall itself ends in, by the least
   * part of the way that clears it, and what is still under is lifted. Each frame from its own pose: nothing is kept between frames.
   */
  const FOLD = { armL: [.45, -.25], elbowL: 1.5, armR: [.55, .22], elbowR: 1.4 };
  const fallPose = (rider, q) => {
    poser(rider)(q); R.finishFall(rider, q);
    const low = () => lowestBody(rider, { headSink: 'rig' }).y, arm = side => { const m = lowestByPart(rider); return Math.min(m['upper arm ' + side], m['forearm ' + side]) - GY; };
    const u0 = GY - low(); if (u0 <= .012) return;
    const lift = Math.min(u0, .06), at = o => { poser(rider)(o); R.finishFall(rider, o); rider.position.y += lift; rider.updateMatrixWorld(true); };   // (what is a few cm under lies a few cm higher; the rest is the arms')
    at(q);
    let cur = q;
    for (const side of ['L', 'R']) {
      if (arm(side) >= -.012) continue;
      const mixed = k => { const o = { ...cur }, a = cur['arm' + side] ?? [0, 0], e = cur['elbow' + side] ?? 0; o['arm' + side] = a.map((x, i) => x + (FOLD['arm' + side][i] - x) * k); o['elbow' + side] = e + (FOLD['elbow' + side] - e) * k; return o; };
      const clears = k => { at(mixed(k)); return arm(side) >= -.012; };
      let lo = 0, hi = 1; if (clears(1)) { for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (clears(mid)) hi = mid; else lo = mid; } } else hi = 1;
      cur = mixed(hi);
    }
    at(cur);
    const u = GY - low(); if (u > .005) { rider.position.y += u; rider.updateMatrixWorld(true); }
  };
  const M = { yul: R.createMount(horses.yul, yul, poser(yul)), ren: R.createMount(horses.ren, ren, poser(ren)), troop: troopers.map((f, i) => R.createMount(horses.troop[i], f, poser(f))), south: S.map((f, i) => R.createMount(horses.south[i], f, poser(f))) };
  /** A route for one horse: its speed picks the gait for that horse's size. */
  const path = (keys, horse, o = {}) => R.ridePath(keys, { groundAt, fault, horse, ...o });
  /** A straight run along x: at x0 at time t0, at speed vx (signed), for dur seconds. */
  const run = (t0, x0, z, vx, dur, horse, o) => path([[t0, x0, z], [t0 + dur, x0 + vx * dur, z]], horse, o);
  const dust = (p, from, to, amount = 1) => events.push(...R.dustEvents(p, { from, to, amount }));
  const idAt = t => CUT[Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6))].id;
  const armed = (fig, on) => { if (fig.props.weapon) fig.props.weapon.visible = on; };
  const sword = on => armed(yul, on);
  /** The measures of a mount a lens frames (m over the ground): its horse's ears and saddle, its rider's chest, shoulders, eyes and head. */
  const ms = m => R.mountMeasure(m.horse, m.rider);
  const pace = m => R.paceOf(m.horse.size), length = m => m.horse.measure.length;
  const lane = (a, b) => R.passLane(a.horse, b.horse, { riderA: a.rider, riderB: b.rider });
  /** The fov that holds `height` metres of picture at `dist` metres (the frame's own height). */
  const fovFor = (height, dist) => 2 * Math.atan(height / 2 / dist) * 180 / PI;
  const sizes = {};

  // ---- blows from the saddle: four arm poses, made once for the way the blow goes ([right, up, forward] from the sword shoulder)
  const reach = (fig, base, o) => ({ ...base, ...A.reach(fig, base, { side: 'R', ...o }) });
  const cutPoses = (fig, hit, { lean = .14, twist = .28, tilt = -.1 } = {}, thru = null) => (fig.props.weapon ? {
    carry: reach(fig, { lean: 0 }, { toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] }),
    wind: reach(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
    hit: reach(fig, { lean, twist, tilt }, { toward: hit, extend: 1, blade: 'arm' }),
    thru: reach(fig, { lean: lean + .03, twist: twist + .25, tilt: tilt * .6 }, { toward: thru ?? [hit[0] * .55, hit[1] - .28, -.7], extend: .96, blade: 'arm' }),
  } : null);
  /** The arm through a blow that lands at tc: carried, wound up over the shoulder in 9 frames, down in 3, through behind in 5, and back to the carry. */
  const cutAt = (fig, C, tc) => s => { if (!C) return {}; const f = (s - tc) * FPS, mix = (a, b, k) => A.blendPose(a, b, k, fig, true);
    return f < -13 ? C.carry : f < -4 ? mix(C.carry, C.wind, ease((f + 13) / 9)) : f < -3 ? C.wind : f <= 0 ? mix(C.wind, C.hit, ((f + 3) / 3) ** 1.4) : f < 5 ? mix(C.hit, C.thru, 1 - (1 - f / 5) ** 2) : f < 26 ? mix(C.thru, C.carry, ease((f - 9) / 16)) : C.carry; };
  /** Which way a world point is from a rider's sword shoulder, in his own frame ([right, up, forward]), as he is posed. */
  const towardOf = (fig, st, point) => { fig.updateMatrixWorld(true); const d = point.clone().sub(fig.armR.getWorldPosition(v(0, 0, 0))), c = Math.cos(st.yaw), sn = Math.sin(st.yaw); const n = d.length() || 1; return [(d.x * c - d.z * sn) / n, d.y / n, (-d.x * sn - d.z * c) / n]; };
  /** A board held across to the sword side (the left arm brought over, the body turned to the man who comes): what a rider takes a cut on. */
  const BRACE = { armL: [1.15, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 }, GUARD = BRACE;
  const guardAt = (tc, from = 14) => s => { const k = smooth(tc - from * F, tc - (from - 7) * F, s); return Object.fromEntries(Object.entries(GUARD).map(([key, val]) => [key, Array.isArray(val) ? val.map(x => x * k) : val * k])); };
  /**
   * What a struck rider held leaves his hand: from the frame t0 it falls from where his fist was, turning flat as it drops, and lies
   * where it lands (a copy on the ground; the one in the hand is put away). poseAt(t0) poses him as he is on that frame.
   */
  const drops = [];
  function dropProp(prop, poseAt, t0, vel, { bow = false, to = null } = {}) {
    if (!prop) return () => {};
    const lying = prop.clone(); lying.name = 'dropped ' + (prop.name || 'prop'); lying.position.set(0, 0, 0); lying.quaternion.identity(); lying.scale.set(1, 1, 1); lying.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(lying), size = box.getSize(v()), mid = box.getCenter(v()), thinX = size.x <= size.z; lying.visible = false; root.add(lying); drops.push({ prop, lying, bow });
    let p0 = null, q0, sc, flat, yRest, tb, dir;
    const prep = () => { poseAt(t0); prop.updateWorldMatrix(true, false); p0 = prop.getWorldPosition(v()); q0 = prop.getWorldQuaternion(new T.Quaternion()); sc = prop.getWorldScale(v());
      const long = v(0, 1, 0).applyQuaternion(q0); long.y = 0; dir = long.lengthSq() > .01 ? long.normalize() : v(vel[0], 0, vel[1]).normalize(); const up = v(0, 1, 0);
      flat = new T.Quaternion().setFromRotationMatrix(thinX ? new T.Matrix4().makeBasis(up, dir, up.clone().cross(dir)) : new T.Matrix4().makeBasis(dir.clone().cross(up), dir, up));
      yRest = GY + (thinX ? size.x : size.z) * sc.x / 2 + .012 - mid.clone().multiply(sc).applyQuaternion(flat).y; tb = Math.sqrt(2 * Math.max(.02, p0.y - yRest) / 9.8);
      if (to) { const [tx, tz] = to(); vel = [(tx - p0.x) / tb, (tz - p0.z) / tb]; } };   // (to: where it lands, [x, z]: a quiver lies beside the man it fell from)
    const fn = t => { if (t < t0) return; prop.visible = false; lying.visible = true; const u = t - t0, ua = Math.min(u, tb), n = Math.hypot(vel[0], vel[1]) || 1, sl = u > tb ? n * .12 * (1 - (1 - clamp((u - tb) / .25)) ** 2) : 0;
      lying.position.set(p0.x + vel[0] * ua + vel[0] / n * sl, Math.max(yRest, p0.y - 4.9 * ua * ua), p0.z + vel[1] * ua + vel[1] / n * sl); lying.quaternion.slerpQuaternions(q0, flat, ease(clamp(u / tb))); lying.scale.copy(sc); };
    fn.ready = () => { if (!p0) prep(); }; return fn;
  }
  const resetDrops = () => { for (const d of drops) { d.lying.visible = false; if (d.bow) d.prop.visible = true; } };
  /** A rider who rides until he is struck and falls from then on (cineRide.unseat); his horse runs on, and what was in his sword hand falls. */
  const faller = (m, p, fall, seat, { drop = m.rider.props.weapon } = {}) => { let dropped = null; const fn = s => { const st = p.at(s); if (s < fall.at) { m.ride(st, { path: p, ...seat(s) }); return false; } dropped?.ready(); m.horse.pose(st); const q = fall(s); fallPose(m.rider, q); dropped?.(s); return true; };
    if (drop) dropped = dropProp(drop, s => fn0(s), fall.at + 3 * F, [fall.vel[0] * .8, fall.vel[1] * .8]); const fn0 = s => { const st = p.at(s); m.horse.pose(st); const q = fall(s); fallPose(m.rider, q); }; return fn; };
  const fallHeights = {};
  const declareFall = (name, m, p, fall, from, to) => { audit.fallen.push({ name, fig: m.rider, from: fall.at, until: to }); for (const e of fall.events) events.push(e); fallHeights[name] = { horse: m.horse.size, struck: +fall.at.toFixed(3), frames: Math.round((fall.land - fall.at) * FPS) }; impacts.push({ t: fall.land, weight: 2, stop: 0, at: [fall.spot[0], GY + .2, fall.spot[2]], dir: [0, -1, 0], by: m.rider.name, to: 'the ground', res: 'hit' }); };

  // ================================================================== Act 0: three horses, three sizes, under riders of one height
  // Abreast, the smallest nearest the lens (its near side open); its rider walks up and gets on (cineRide.getOn); then
  // they go off together at one speed: the speed at which the smallest gallops and the others still canter (the same
  // frames a stride; the bigger ones' strides are longer).
  const LINE0 = [M.south[3], M.troop[0], M.yul].sort((a, b) => a.horse.size - b.horse.size);   // (the south's, the north's and the captain's: three sizes)
  const [small0, big0] = [LINE0[0], LINE0[2]], T0 = HT.sizes;
  const V0 = (() => { let [lo, hi] = R.gaitBand('gallop', small0.horse.size); for (const m of LINE0.slice(1)) { const c = R.gaitBand('canter', m.horse.size); lo = Math.max(lo, c[0]); hi = Math.min(hi, c[1]); } return hi > lo ? (lo + hi) / 2 : R.sharedSpeed(LINE0.map(m => m.horse), 'gallop'); })();   // (every horse but the smallest in a pure canter)
  const Z0 = [FIELD.lineup[1]]; for (let i = 1; i < 3; i++) Z0.push(Z0[i - 1] + 1.6 * lane(LINE0[i - 1], LINE0[i]));
  const GO0 = T0 + 1.75, P0 = LINE0.map((m, i) => path([[HT.on - 1, FIELD.lineup[0], Z0[i], { stop: true }], [GO0, FIELD.lineup[0], Z0[i]], [GO0 + 1, FIELD.lineup[0] + .32 * V0, Z0[i]], [GO0 + 1.85, FIELD.lineup[0] + 1.05 * V0, Z0[i]], [GO0 + 4.4, FIELD.lineup[0] + 3.6 * V0, Z0[i]]], m.horse, { phase: [.1, .45, .8][i], yaw0: R.headingOf(1, 0) }));
  P0.forEach(p => dust(p, T0, HT.walk));
  // getting on: he walks from behind his horse's near side to its shoulder (a route of cineGait.js), turns to its tail, and climbs up
  const AT0 = HT.on + 2.0, ON0 = R.getOn(small0.horse, small0.rider, P0[0], { at: AT0, groundAt }), RIDER0 = small0.rider;
  const W0 = (() => { small0.horse.pose(P0[0].at(AT0)); const bq = small0.horse.body.getWorldQuaternion(new T.Quaternion()), fwd = v(0, 0, -1).applyQuaternion(bq).setY(0).normalize(), near = v(-1, 0, 0).applyQuaternion(bq).setY(0).normalize(), a = v(ON0.spot[0], 0, ON0.spot[1]).addScaledVector(fwd, -2.4).addScaledVector(near, .5);
    return { fwd, near, seat: small0.horse.seatWorld(), walk: gaitRoute([[HT.on, a.x, a.z], [AT0 - .4, ON0.spot[0], ON0.spot[1], { yaw: ON0.yaw }], [AT0, ON0.spot[0], ON0.spot[1], { yaw: ON0.yaw }]], { leg: RIDER0 }) }; })();
  function sizes0(t) { now = t; for (const f of [yul, ren, ...troopers, ...S]) armed(f, false); if (RIDER0.props.shield) RIDER0.props.shield.visible = false;   // (his board and his sword put away: slung, not in his hands as he climbs)
    LINE0.forEach((m, i) => { if (m !== small0 || t >= ON0.seated) { if (m === small0) RIDER0.userData.afoot = false; m.ride(P0[i].at(t), { path: P0[i] }); return; }
      const q = ON0(t); if (q) { RIDER0.userData.afoot = false; poser(RIDER0)(q); ON0.finish(q); return; }
      // walking up: the horse stands, its reins on its neck; he walks with a cineGait route
      m.horse.pose(ON0.horse(P0[i].at(t), t)); const w = W0.walk(t); RIDER0.userData.afoot = true; RIDER0.userData.onoff = null; pose(RIDER0, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase, stride: w.stride }, now, { y: GY }); });
  }
  LINE0.forEach((m, i) => audit.mounts.push({ name: `0: ${m.rider.name}`, horse: m.horse, rider: m.rider, from: HT.on, to: HT.walk - F, hands: 'reins' }));
  sizes.getOn = { horse: small0.horse.size, plan: Object.fromEntries(Object.entries(ON0.plan).map(([k, x]) => [k, +x.toFixed(2)])), walk: [HT.on, +(AT0).toFixed(2)], foot: +ON0.foot.toFixed(2), seated: +ON0.seated.toFixed(2) };
  sizes.lineup = LINE0.map((m, i) => ({ rider: m.rider.name, horse: m.horse.size, gait: P0[i].gaitAt(V0).name, speed: +V0.toFixed(2), stride: +(V0 * P0[i].strideTime(V0)).toFixed(2), frames: +(P0[i].strideTime(V0) * FPS).toFixed(1) }));

  // ================================================================== In a hurry: getting on (round 03)
  // The user, 2026-11-27 (about 17:45): "Have a fast hop on and off the horse version to represent the way soldiers do it
  // at war time." An order is shouted in the southern lines: the first rider runs to his standing horse and vaults on
  // (cineRide.getOn { quick: true }: no stirrup, his hands on the saddle, a spring, the leg over the croup) and the horse
  // is away at once and gathers into a gallop; then a northern soldier runs beside his horse as it walks off and vaults on beside
  // it (the user: "you can make the northern horses a bit smaller": the north's 1.42 is the largest every northern soldier can
  // vault onto; the south's are 1.22; a vault reaches a saddle no higher than about 1.47's, cineRide.quickPlan). Both face
  // west, so their near (left) side is the south side, toward the day's sun, and the lens stands there.
  const [QX, QZ] = FIELD.hurry, QM = [M.south[2], M.troop[2]], QW = R.headingOf(-1, 0), QF = R.QUICK_FRAMES.on;
  const seatedAt = (m, at) => at + (QF.plant + QF.crouch + QF.push + QF.over + QF.seat) / FPS + R.quickPlan(m.horse, m.rider).climb;
  const QAT = [HT.hurry + 1.05, HT.hurry2 + 1.0], QS = QM.map((m, i) => seatedAt(m, QAT[i])), QZ2 = QZ - 5.5, QV2 = .9 * R.gaitSpeed('walk', QM[1].horse.size);
  // (away at once: a gathered start into the gallop, every horse's own pace; the second horse walks west until he is on it)
  const away = (t0, x0, z, pc) => [[t0 + .6, x0 - 2.4 * pc, z], [t0 + 1.1, x0 - 8 * pc, z], [t0 + 1.8, x0 - 18 * pc, z], [t0 + 4, x0 - 49 * pc, z]];
  const QP = [
    path([[HT.hurry - 1, QX, QZ, { stop: true }], [QS[0] - .03, QX, QZ], ...away(QS[0], QX, QZ, pace(QM[0]) / 1.25)], QM[0].horse, { yaw0: QW, phase: .2 }),
    (() => { const xs = QX + 4 - QV2 * (QS[1] - QAT[1]); return path([[HT.hurry - 1, xs + QV2 * (QS[1] - HT.hurry + 1), QZ2], [QS[1], xs, QZ2], ...away(QS[1], xs, QZ2, pace(QM[1]) / 1.25)], QM[1].horse, { yaw0: QW, phase: .6 }); })(),
  ];
  const QON = QM.map((m, i) => R.getOn(m.horse, m.rider, QP[i], { at: QAT[i], quick: true, groundAt, ...(i === 0 ? { from: HT.hurry - .05, back: 3.6 } : { from: HT.hurry2 - .02 }) }));
  QP.forEach(p => dust(p, HT.hurry, HT.sizes, .9));
  function hurryOn(t) { now = t; for (const f of [yul, ren, ...troopers, ...S]) armed(f, false); for (const m of QM) if (m.rider.props.shield) m.rider.props.shield.visible = false;   // (boards and swords slung, as the calm rider's are)
    QM.forEach((m, i) => { const q = QON[i](t); if (q) { poser(m.rider)(q); QON[i].finish(q); return; }
      if (t >= QON[i].seated) { m.ride(QP[i].at(t), { path: QP[i] }); return; }
      m.horse.pose(QON[i].horse(QP[i].at(t), t)); m.rider.visible = false; }); }      // (before he runs in: not in the picture)
  QM.forEach((m, i) => audit.mounts.push({ name: `quick on: ${m.rider.name}`, horse: m.horse, rider: m.rider, from: HT.hurry, to: HT.sizes - F, hands: 'reins' }));
  sizes.quickOn = QM.map((m, i) => ({ rider: m.rider.name, horse: m.horse.size, from: +QON[i].from.toFixed(2), hands: +QON[i].at.toFixed(2), take: +QON[i].take.toFixed(2), top: +QON[i].top.toFixed(2), seated: +QON[i].seated.toFixed(2), handsToSeat: +(QON[i].seated - QON[i].at).toFixed(2), armsCarry: +QON[i].plan.share.toFixed(2), rise: +QON[i].plan.rise.toFixed(2), moving: QON[i].moving, gallopBy: +(() => { for (let t = QON[i].seated; t < QON[i].seated + 4; t += F) if (QP[i].gaitAt(QP[i].sample(t).v).name === 'gallop') return t - QON[i].at; return NaN; })().toFixed(2) }));

  // ================================================================== Act I: one horse, four gaits on one line
  // the keys are round 01's, laid out in this horse's strides: each change of speed takes 0.6-0.7 s, so the gait changes inside a shot
  const pY = pace(M.yul), [X1, Z1] = FIELD.gaits;
  const P1 = path(shift([[0, 0, 0], [2.0, 3.4, 0], [2.6, 5.1, 0], [4.2, 11.2, 0], [4.8, 14.3, 0], [6.2, 23.4, 0], [6.9, 29.9, 0], [9.1, 55.2, 0]].map(([t, x, z]) => [t, X1 + x * pY, Z1 + z * pY]), HT.walk), horses.yul, { phase: .1 });
  dust(P1, HT.walk, HT.start);
  function gaits(t) { now = t; sword(false); M.yul.ride(P1.at(t), { path: P1 }); }
  audit.mounts.push({ name: 'I: Yul', horse: horses.yul, rider: yul, from: HT.walk, to: HT.start - F, hands: 'reins' });

  // ================================================================== Act II: a rider: start, charge, turn, stop, rear
  // round 01's route in this horse's strides, laid round the pole the captain turns
  const X2 = FIELD.pole[0] - 18 * pY, Z2 = FIELD.pole[1] + 10 * pY, T2 = HT.start, SKID2 = [T2 + 5.5, T2 + 6.3], REAR2 = { at: HT.rear + 9 * F, up: 9, hold: 16, down: 7 };
  const P2 = path(shift([[0, 0, 0, { stop: true }], [.5, 0, 0], [2.1, 12, 0], [3.1, 22, -4], [3.7, 24, -10], [4.4, 20, -15], [5.2, 11, -15.5], [6.3, 4, -15.4, { stop: true }], [8.7, 4, -15.4]].map(([t, x, z, o]) => (o ? [t, x * pY, z * pY, o] : [t, x * pY, z * pY])), T2, X2, Z2), horses.yul, { skids: [SKID2], rears: [REAR2], yaw0: R.headingOf(1, 0) });
  const SP2 = [X2 + 4 * pY, Z2 - 15.4 * pY];
  dust(P2, T2, HT.hunted, 1.2);
  function rider(t) { now = t; sword(false); M.yul.ride(P2.at(t), { path: P2 }); }
  audit.mounts.push({ name: 'II: Yul', horse: horses.yul, rider: yul, from: T2, to: HT.hunted - F, hands: 'reins' });

  // ================================================================== Act III: hunted. He looks back, ducks, and the arrow goes by
  // The captain gallops east; the southern archer is 26 m behind him and a little to his right, so the captain is ahead of the archer's bow hand.
  const T3 = HT.hunted, V3 = R.sharedSpeed([horses.yul, horses.south[1]]), GAP3 = 26, top = .87;   // .87 of a stride: the middle of the gallop's time in the air
  const [X3, Z3] = FIELD.hunted, Z3S = Z3 + 1.81 * lane(M.yul, M.south[1]);
  const REL3F = Math.round((HT.drawn - T3) * FPS) + 18;                               // the frame of the act on which he looses
  const PY3 = run(T3 - .3, X3 - V3 * .3, Z3, V3, 6.2, horses.yul, { phase: .35 });
  const PS3 = run(T3 - .3, X3 - GAP3 - V3 * .3, Z3S, V3, 6.2, horses.south[1], { phase: top - (REL3F * F + .3) / R.strideTime(V3, horses.south[1].size) + 40 });
  const CANT = (+(globalThis.process?.env?.RIDE_CANT ?? 46)) * PI / 180;                                                         // a bow from the saddle is held well over, its lower limb outside the horse's neck
  const KS1 = AR.createArcher(S[1], { hand: 'L', root, cant: CANT, pose: q => M.south[1].put(q) });
  const REL3 = AR.releaseAt(T3 + REL3F * F);
  const hunter3 = s => { const st = PS3.at(s); horses.south[1].pose(st); return M.south[1].keys(st, { hands: 'none', steady: smooth(REL3 - 26 * F, REL3 - 16 * F, s) * (1 - smooth(REL3 + 4 * F, REL3 + 14 * F, s)), path: PS3, extra: { twist: .5 } }); };
  // the arrow is aimed through the captain's sword shoulder as he sits upright (wherever his saddle is), and comes to the ground beyond him
  const target3 = (() => {
    now = REL3; M.south[1].put(hunter3(REL3)); S[1].updateMatrixWorld(true); const B = S[1].chest.localToWorld(v(0, .3, 0)), sp = 52 + V3;
    let tp = REL3 + GAP3 / 52, P = null; for (let n = 0; n < 3; n++) { M.yul.ride(PY3.at(tp), { path: PY3 }); yul.updateMatrixWorld(true); P = yul.armR.getWorldPosition(v()).add(v(0, .06, 0)); tp = REL3 + Math.hypot(P.x - B.x, P.z - B.z) / sp; }
    const h = Math.hypot(P.x - B.x, P.z - B.z), t1 = h / sp, vy = (P.y - B.y + 4.9 * t1 * t1) / t1, tl = (vy + Math.sqrt(vy * vy + 19.6 * (B.y - GY))) / 9.8, dx = (P.x - B.x) / h, dz = (P.z - B.z) / h;
    return [B.x + dx * sp * tl, GY, B.z + dz * sp * tl];
  })();
  const seq3 = KS1.shots([{ release: REL3, speed: 52 + V3, target: target3, bodyAt: hunter3, sink: .16, waiting: 0, beats: { take: false, set: 8, hold: 9 }, name: 'III: the hunter, at the captain',
    onSolved: sh => impacts.push({ t: sh.flight.hit, weight: 1, stop: 0, at: sh.to.toArray(), dir: [1, -.2, 0], by: S[1].name, to: 'the ground', res: 'miss' }) }]);
  // he looks back over his sword shoulder (10 frames), sees the bow drawn, faces front and goes down beside the neck two frames after the release
  const glance3 = s => { const k = smooth(HT.glance + 2 * F, HT.glance + 8 * F, s) * (1 - smooth(REL3 - 1 * F, REL3 + 4 * F, s)); return { headYaw: -1.15 * k, twist: -.42 * k, headPitch: .05 * k }; };
  // the arrow is beside him at PASS3 (its flight is uniform over the ground; found once, when first asked for): he goes down in the 6 frames that end 2 frames
  // before it, in the shot that is on him, and comes up in 10
  let PASS3 = null; const pass3 = () => PASS3 ??= (() => { const sh = seq3.list[0], fl = sh.flight; if (!fl) return REL3 + .5; let best = sh.release, d = Infinity; for (let s = sh.release; s <= fl.hit; s += 1 / 240) { const x = lerp(fl.from.x, fl.to.x, (s - sh.release) / (fl.hit - sh.release)), e = Math.abs(x - PY3.sample(s).x); if (e < d) { d = e; best = s; } } return best; })();
  const duck3 = s => { const tp = pass3(); return smooth(tp - 8 * F, tp - 2 * F, s) * (1 - smooth(tp + 6 * F, tp + 16 * F, s)); };
  const yul3 = (s, up = false) => { const d = up ? {} : R.duckKeys(duck3(s), -1), g = glance3(s); return M.yul.ride(PY3.at(s), { path: PY3, extra: { ...d, twist: (d.twist ?? 0) + g.twist, headYaw: g.headYaw, headPitch: (d.headPitch ?? 0) + g.headPitch } }); };
  dust(PY3, T3, HT.draw3); dust(PS3, T3, HT.draw3);
  function dodge(t) { now = t; sword(false); const id = idAt(t); if (id !== 'drawn') yul3(t); if (id === 'hunted' || id === 'drawn') seq3.at(t, hunter3(t)); else { seq3.arrowsAt(t); if (id === 'stuck') hunterCarry(PS3, t); } }
  audit.mounts.push({ name: 'III: Yul', horse: horses.yul, rider: yul, from: T3, to: HT.draw3 - F, hands: 'reins', shown: t => idAt(t) !== 'drawn' },
    { name: 'III: the hunter', horse: horses.south[1], rider: S[1], from: T3, to: HT.draw3 - F, hands: 'none', aims: [[REL3 - 12 * F, REL3]], busy: () => ({ L: true, R: true }), shown: t => ['hunted', 'drawn', 'stuck'].includes(idAt(t)) });

  // ================================================================== Act IV: from the saddle: a mark to the side; then the hunter behind him
  const T4 = HT.draw3, V4 = R.sharedSpeed([horses.ren, horses.south[1]]), [X4, Z4] = FIELD.archer, REL4 = [42, 114];   // the frames (of the act) on which he looses: the top of a stride, six strides apart
  const P4r = run(T4 - 1, X4 - V4, Z4, V4, 8.4, horses.ren, { phase: top - (REL4[0] * F + 1) / R.strideTime(V4, horses.ren.size) + 40 });
  const P4s = run(T4 - 1, X4 - V4 - 14, Z4 - 8, V4, 8.4, horses.south[1], { phase: .55 });   // the hunter: 14 m behind him and 8 m to his left
  const KR = AR.createArcher(ren, { hand: 'L', root, cant: CANT, pose: q => M.ren.put(q) });
  const RELT = REL4.map(f => AR.releaseAt(T4 + f * F)), AIM4 = RELT.map(r => [r - 22 * F, r]);
  const BUTT = [(() => { const s = P4r.sample(RELT[0]); return { x: s.x + 2.5, z: Z4 - 12 }; })()];   // 12 m to his bow side and a little ahead of where he looses
  const butts = BUTT.map((b, i) => { const g = makeButt(); g.position.set(b.x, GY, b.z); const at = P4r.sample(RELT[i]); g.rotation.y = Math.atan2(at.x - b.x, at.z - b.z); g.name = `mark ${i + 1}`; root?.add(g); g.updateMatrixWorld(true); return g; });
  const steadyAt = s => Math.max(...AIM4.map(([a, b]) => smooth(a - 12 * F, a - 2 * F, s) * (1 - smooth(b + 4 * F, b + 14 * F, s))));
  const renBody = s => { const st = P4r.at(s); horses.ren.pose(st); return M.ren.keys(st, { hands: 'none', steady: steadyAt(s), path: P4r, extra: { twist: .5 } }); };
  const BOWARM = { armL: [.42, -.6], elbowL: 1.0 };                                 // a bow carried in the left hand out from his side, clear of his leg (on a big horse the leg is out over the barrel's edge), the right on the reins' knot
  const carrier = (K, m) => (p, s, o = {}) => { const st = p.at(s); m.horse.pose(st); const q = m.keys(st, { hands: 'knot', path: p, ...o }); K.carry({ ...q, ...BOWARM }); R.finishSeat(m.horse, m.rider, q); };
  const hunterCarry = carrier(KS1, M.south[1]), renCarry = carrier(KR, M.ren);
  // the hunter, until the arrow is in him: riding, his bow carried. (The arrow's own solver poses him at its arrival: he is still in the saddle then.)
  let fall4 = null;
  /** Where a thing lies beside a fallen man: `gap` m from his hips, to the side of his own length, [x, z] (his body lies on the ground as he is posed at `at()`). */
  const lieBeside = (who, poseAt, at, gap) => () => { poseAt(at()); who.updateMatrixWorld(true); const h = who.hips.getWorldPosition(v(0, 0, 0)), d = who.skull.getWorldPosition(v(0, 0, 0)).sub(h); d.y = 0; d.normalize(); return [h.x - d.z * gap, h.z + d.x * gap]; };
  const hunterFalls = s => { horses.south[1].pose(P4s.at(s)); const q = fall4(s); fallPose(S[1], q); }; let dropBow4 = null, dropQuiver4 = null;
  const hunter4 = (s) => { if (fall4 && s >= fall4.at) { dropBow4 ??= dropProp(KS1.bow, hunterFalls, fall4.at + 2 * F, [fall4.vel[0] * .7, fall4.vel[1] * .7], { bow: true }); dropQuiver4 ??= dropProp(S[1].props.quiver, hunterFalls, fall4.at + 5 * F, [fall4.vel[0] * .5, fall4.vel[1] * .5], { bow: true, to: lieBeside(S[1], hunterFalls, () => fall4.rest + .2, .95) }); dropBow4.ready(); dropQuiver4.ready?.(); hunterFalls(s); dropBow4(s); dropQuiver4(s); } else hunterCarry(P4s, s); };
  const BOX = { min: [-.5, .75, -.08], max: [.5, 1.75, .08] }, depthOf = fig => fig.spec?.torso?.size?.[2] ?? .3;
  const seq4 = KR.shots([
    (() => { const st = P4r.at(RELT[0]), to = butts[0].localToWorld(v(-.08, 1.31, .08)); return { release: RELT[0], speed: R.looseSpeed(st, [st.x, ms(M.ren).shoulders, st.z], to.toArray()), target: to, stick: { part: butts[0], poseAt: () => {}, box: BOX, sink: .09 }, bodyAt: renBody, sink: .1, waiting: 0, beats: { take: false, set: 6, hold: 12 }, name: 'IV: Ren, to the side',
      onSolved: sh => impacts.push({ t: sh.flight.hit, weight: 2, stop: 0, at: sh.to.toArray(), dir: [0, 0, -1], by: 'ren', to: butts[0].name, res: 'block' }) }; })(),
    { release: RELT[1], speed: 52 - V4 * .8, target: s => (hunter4(s), S[1].chest.localToWorld(v(.03, .3, -depthOf(S[1]) / 2 - .03))), stick: { ...AR.bodyBox(S[1], 'chest', { armour: .03 }), poseAt: s => hunter4(s), sink: .1 }, bodyAt: renBody, sink: .14, beats: { hold: 12 }, name: 'IV: Ren, to the rear, into the hunter',
      onSolved: sh => impacts.push({ t: sh.flight.hit, weight: 3, stop: 0, at: sh.to.toArray(), dir: [-1, 0, -.4], by: 'ren', to: S[1].name, res: 'hit', hero: true }) },
  ]);

  // ================================================================== Act V: a troop of ten
  // round 01's lead route (straight, then a wheel to the left) at the troop's own gallop, spaced in its biggest horse's lengths
  const T5 = HT.ahead4, RIDERS5 = [{ m: M.yul, hands: 'reins' }, { m: M.ren, bow: true }, ...M.troop.map(m => ({ m, hands: 'reins' }))], H5 = RIDERS5.map(r => r.m.horse);
  const V5 = clamp(R.gaitSpeed('gallop', H5.map(h => h.size).sort((a, b) => a - b)[H5.length >> 1]), R.sharedSpeed(H5, 'gallop', .02), R.sharedSpeed(H5, 'gallop', .98)), q5 = V5 / 11.58;
  // (the shape round 01 drew for a lead at 11.58 m/s, scaled by this troop's speed: the same turn in the same seconds)
  const LEAD5 = [[0, 0, 0], [1.9, 22, 0], [2.9, 33.1, -3], [3.9, 41.1, -11.1], [4.9, 44, -22.2], [5.9, 40.9, -33.3]].map(([t, x, z]) => [T5 + t, FIELD.troop[0] + x * q5, FIELD.troop[1] + z * q5]);
  const SLOTS = R.wedge(10, { horses: H5, gap: 1.04, depth: 1.41, seed: 4 }), BIG5 = Math.max(...H5.map(h => h.measure.length));
  const P5 = R.troopKeys(LEAD5, SLOTS, { groundAt, size: horses.yul.size }).map((keys, i) => path(keys, H5[i], { phase: SLOTS[i].phase, tempo: 1 + (((i * 7) % 10) / 9 - .5) * .09 }));
  P5.forEach(p => dust(p, T5, HT.closing6, .8));
  function rideOne(r, st, p, o = {}) { if (r.bow) renCarry(p, st.t, o); else { r.m.horse.pose(st); r.m.put(r.m.keys(st, { hands: r.hands, path: p, ...o })); } }
  function troop(t) { now = t; sword(false); RIDERS5.forEach((r, i) => rideOne(r, P5[i].at(t), P5[i])); }
  RIDERS5.forEach((r, i) => audit.mounts.push({ name: `V: ${r.m.rider.name}`, horse: r.m.horse, rider: r.m.rider, from: T5, to: HT.closing6 - F, hands: r.bow ? 'knot' : r.hands }));
  audit.troops.push(RIDERS5.map(r => `V: ${r.m.rider.name}`));
  sizes.troop = { speed: +V5.toFixed(2), gap: +(SLOTS[2].right - SLOTS[1].right).toFixed(2), depth: +(SLOTS[1].back).toFixed(2), gaits: RIDERS5.map((r, i) => `${r.m.rider.name} ${r.m.horse.size}: ${P5[i].gaitAt(V5).name}`) };

  // ================================================================== Act VI: two riders at each other
  // They ride at each other on two lines a lane apart, each with the other on his sword side. The southern champion holds his board up before him;
  // the captain's blade, held out on a straight arm, is ridden into it, and the champion goes back over his horse's croup.
  const T6 = HT.closing6, V6 = R.sharedSpeed([horses.yul, horses.south[0]]), [XM6, ZY6] = FIELD.joust, MEET6 = T6 + 73 * F, LANE6 = 1.1 * lane(M.yul, M.south[0]);
  const PY6 = run(T6 - .4, XM6 - V6 * (MEET6 - T6 + .4), ZY6, V6, 6.4, horses.yul, { phase: .2 });
  const mkS6 = (dz = 0, dx = 0) => run(T6 - .4, XM6 + V6 * (MEET6 - T6 + .4) + dx, ZY6 + LANE6 + dz, -V6, 6.4, horses.south[0], { phase: .7 });
  const blow6 = solveBlow({ atk: { m: M.yul, p: PY6, o: { hands: 'left' } }, def: { m: M.south[0], mk: mkS6, o: s => ({ hands: 'none' }) }, on: 'board', near: MEET6 });
  const PS6 = blow6.defPath, TC6 = blow6.tc, cut6 = cutAt(yul, blow6.poses, TC6), guard6 = guardAt(TC6, 22);
  const fall6 = R.unseat(horses.south[0], S[0], PS6, { at: TC6, kind: 'back', side: -1, groundAt, seat: { hands: 'none', extra: guard6(TC6) } });
  impacts.push({ t: TC6, weight: 3, at: blow6.point.toArray(), dir: [1, 0, 0], by: yul.name, to: S[0].name, res: 'block', hero: true });
  const warp6 = hitStop(impacts.filter(i => i.t === TC6));
  const champ6 = faller(M.south[0], PS6, fall6, s => ({ hands: 'none', extra: guard6(s) }));
  declareFall('VI: the champion', M.south[0], PS6, fall6, TC6, HT.groups7 - F);
  dust(PY6, T6, HT.groups7); dust(PS6, T6, HT.groups7);
  function joust(t) { now = t; const s = warp6(t); sword(true); armed(S[0], true); M.yul.ride(PY6.at(s), { hands: 'left', path: PY6, extra: cut6(s) }); champ6(s); }
  audit.mounts.push({ name: 'VI: Yul', horse: horses.yul, rider: yul, from: T6, to: HT.groups7 - F, hands: 'left', clock: warp6 },
    { name: 'VI: the champion', horse: horses.south[0], rider: S[0], riderUntil: TC6, from: T6, to: HT.groups7 - F, hands: 'none', busy: () => ({ L: true, R: true }), clock: warp6 });
  const ZS6 = PS6.sample(TC6).z;

  // ================================================================== Act VII: two groups meet and ride through each other
  // Six from the west, four from the east. The lanes, south to north, are laid a number of lanes (cineRide.passLane) apart: a pair that fights
  // 1.38 lanes, a pair whose cut is ducked 1.1, two who only pass 1.23 (round 01's composition, in lanes of these horses).
  const T7 = HT.groups7, R7 = [[M.troop[2], 'N', 108, 3], [M.troop[0], 'N', 90, 5], [M.south[2], 'S', 90, 5], [M.yul, 'N', 66, 0], [M.south[3], 'S', 66, 0], [M.troop[1], 'N', 102, 2], [M.south[4], 'S', 102, 2], [M.south[5], 'S', 118, -2], [M.ren, 'N', 118, -2], [M.troop[3], 'N', 132, 0]];
  const GAPS7 = [2.61, 1.1, 1.23, 1.38, 1.23, 1.38, 1.23, 1.38, 4.93], Z7 = [FIELD.clash[1]]; for (let i = 0; i < GAPS7.length; i++) Z7.push(Z7[i] + GAPS7[i] * lane(R7[i][0], R7[i + 1][0]));
  const V7 = R.sharedSpeed(R7.map(r => r[0].horse)), ZC = (Z7[3] + Z7[5]) / 2;
  const laneOf = m => Z7[R7.findIndex(r => r[0] === m)], rowOf = m => R7.find(r => r[0] === m);
  const north7 = [M.yul, M.troop[0], M.troop[1], M.ren, M.troop[2], M.troop[3]].map(m => ({ m, z: laneOf(m), meet: rowOf(m)[2], x: FIELD.clash[0] + rowOf(m)[3], ...(m === M.yul ? { o: { hands: 'left' } } : {}), ...(m === M.ren ? { bow: true } : {}) }));
  const south7 = [M.south[3], M.south[2], M.south[4], M.south[5]].map(m => ({ m, z: laneOf(m), meet: rowOf(m)[2], x: FIELD.clash[0] + rowOf(m)[3] }));
  const runN = (r, i, dz = 0, dx = 0) => run(T7 - .4, r.x - V7 * (r.meet * F + .4) + dx, r.z + dz, V7, 7.6, r.m.horse, { phase: (i * .37 + .11) % 1 });
  const runS = (r, i, dz = 0, dx = 0) => run(T7 - .4, r.x + V7 * (r.meet * F + .4) + dx, r.z + dz, -V7, 7.6, r.m.horse, { phase: (i * .29 + .53) % 1 });
  north7.forEach((r, i) => { r.p = runN(r, i); }); south7.forEach((r, i) => { r.p = runS(r, i); });
  // 1. the captain's cut on a board: the rider goes back over his croup
  const blow7a = solveBlow({ atk: { m: M.yul, p: north7[0].p, o: { hands: 'left' } }, def: { m: south7[0].m, mk: (dz, dx) => runS(south7[0], 0, dz, dx), o: () => ({ hands: 'none' }) }, on: 'board', near: T7 + 66 * F });
  south7[0].p = blow7a.defPath; const cut7a = cutAt(yul, blow7a.poses, blow7a.tc), guard7a = guardAt(blow7a.tc, 20);
  const fall7a = R.unseat(south7[0].m.horse, south7[0].m.rider, south7[0].p, { at: blow7a.tc, kind: 'back', side: -1, groundAt, seat: { hands: 'none', extra: guard7a(blow7a.tc) } });
  // 2. a southern cut ducked: the northern rider goes down beside his horse's neck and the blade passes over him (aimed at his head as he sat)
  const TD7 = T7 + 90 * F, cutS2 = (() => { now = TD7; M.troop[0].ride(north7[1].p.at(TD7), { path: north7[1].p }); const st = south7[1].p.at(TD7); south7[1].m.ride(st, { hands: 'none', path: south7[1].p }); const head = troopers[0].head.localToWorld(v(0, .35, 0)); return cutPoses(south7[1].m.rider, towardOf(south7[1].m.rider, st, head), { lean: .08, twist: .12, tilt: -.04 }); })();
  const swing7b = cutAt(south7[1].m.rider, cutS2, TD7), duck7b = s => smooth(TD7 - 9 * F, TD7 - 3 * F, s) * (1 - smooth(TD7 + 4 * F, TD7 + 14 * F, s));
  // 3. a southern cut that reaches a northern rider: he is done; he slumps and comes off the far side
  const blow7c = solveBlow({ atk: { m: south7[2].m, p: south7[2].p, o: { hands: 'none' } }, def: { m: M.troop[1], mk: (dz, dx) => runN(north7[2], 2, dz, dx), o: () => ({ hands: 'reins' }) }, on: 'body', near: T7 + 102 * F });
  north7[2].p = blow7c.defPath; const cut7c = cutAt(south7[2].m.rider, blow7c.poses, blow7c.tc);
  const fall7c = R.unseat(M.troop[1].horse, troopers[1], north7[2].p, { at: blow7c.tc, kind: 'side', side: -1, groundAt });
  // 4. Ren's arrow, from 12 m, into the rider who comes at him: off his horse before they meet
  const REL7 = AR.releaseAt(T7 + 100 * F), P7r = north7[3].p, P7s5 = south7[3].p;
  const ren7Body = s => { const st = P7r.at(s); horses.ren.pose(st); return M.ren.keys(st, { hands: 'none', steady: smooth(REL7 - 30 * F, REL7 - 20 * F, s) * (1 - smooth(REL7 + 4 * F, REL7 + 14 * F, s)), path: P7r, extra: { twist: .5 } }); };
  let fall7d = null;
  const s5at = s => { const m = south7[3].m; if (fall7d && s >= fall7d.at) { m.horse.pose(P7s5.at(s)); const q = fall7d(s); fallPose(m.rider, q); } else m.ride(P7s5.at(s), { hands: 'none', path: P7s5, extra: { armL: GUARD.armL.map(x => x * .5), elbowL: 1.0 } }); };
  const seq7 = KR.shots([{ release: REL7, speed: 52 + V7 * .9, target: s => (s5at(s), S[5].chest.localToWorld(v(-.04, .28, -depthOf(S[5]) / 2 - .03))), stick: { ...AR.bodyBox(S[5], 'chest', { armour: .03 }), poseAt: s => s5at(s), sink: .1 }, bodyAt: ren7Body, sink: .14, waiting: 1, then: 'hold', beats: { take: false, set: 6, hold: 10 }, name: 'VII: Ren, into the rider who comes at him',
    onSolved: sh => impacts.push({ t: sh.flight.hit, weight: 2, stop: 0, at: sh.to.toArray(), dir: [1, 0, 0], by: 'ren', to: S[5].name, res: 'hit' }) }]);

  // ================================================================== Act VIII: horse against foot
  // A line of six men with boards; the riders come through it in lanes laid between them: each man stands his own room (0.6 m) clear of a
  // horse's half-lane on either side (cineRide.passLane), the captain's lane beside the man he cuts down, Ren's beyond the line's end.
  const T8 = HT.line5, [LX, LZ0] = FIELD.line, TC8 = T8 + 74 * F;
  const TROOP8 = [{ m: M.troop[4], hands: 'reins' }, { m: M.troop[5], hands: 'reins' }];
  const half8 = m => R.passLane(m.horse, m.horse, { riderA: m.rider, riderB: m.rider, room: 0 }) / 2, ROOM8 = .6;
  const LZ = [], LANE = {}; { let z = LZ0; LZ.push(z); z += ROOM8 + half8(TROOP8[0].m); LANE.a = z; z += half8(TROOP8[0].m) + ROOM8; LZ.push(z); z += ROOM8 + half8(TROOP8[1].m); LANE.b = z; z += half8(TROOP8[1].m) + ROOM8; LZ.push(z);
    z += ROOM8 + half8(M.yul); LANE.yul = z; z += half8(M.yul) + ROOM8; LZ.push(z); z += 2.4; LZ.push(z); z += 2.4; LZ.push(z); z += .9 + half8(M.ren); LANE.ren = z; }
  const V8 = R.sharedSpeed([horses.yul, horses.ren, TROOP8[0].m.horse, TROOP8[1].m.horse], 'gallop', .3);
  const P8 = {
    yul: path(shift([[-.6, LX - V8 * 3.1, 0], [2.467, LX - .2, 0], [3.6, LX + 13 * pY, 0], [4.7, LX + 22.7 * pY, -1 * pY], [5.45, LX + 25.4 * pY, -1.6 * pY, { stop: true }], [HT.end - T8 + 1, LX + 25.4 * pY, -1.6 * pY]], T8, 0, LANE.yul), horses.yul, { skids: [[T8 + 4.75, T8 + 5.45]], rears: [{ at: T8 + 5.55, up: 9, hold: 40, down: 7 }], phase: .3 }),
    ren: run(T8 - .6, LX - V8 * 3.0 - 5, LANE.ren, V8, 7.2, horses.ren, { phase: top - (35 * F + .6) / R.strideTime(V8, horses.ren.size) + 40 }),
    a: run(T8 - .6, LX - V8 * 3.9 - 1, LANE.a, V8, HT.hurryOff - T8 + 1.6, TROOP8[0].m.horse, { phase: .62 }),   // (to the end of the scene: they gallop on behind the captain's calm dismount; a run that ended inside it stopped them dead)
    b: run(T8 - .6, LX - V8 * 2.9, LANE.b, V8, HT.hurryOff - T8 + 1.6, TROOP8[1].m.horse, { phase: .93 }),
  };
  TROOP8[0].p = P8.a; TROOP8[1].p = P8.b;
  for (const p of Object.values(P8)) dust(p, T8, HT.hurryOff, .9);   // (to the end of its own scene: the quick dismount follows it)
  const FOOT = footmen.map((f, i) => ({ fig: f, x: LX + .25 * ((i * 3) % 2), z: LZ[i], P: A.posesFor(f) }));
  const STRUCK = 3, ARROWED = 1, BOWLED = 0;
  // the cut: down from the captain's saddle onto the man beside his lane. From a saddle this high a man's head is below the
  // sword's reach on a level arm: he leans out of the saddle and cuts down onto the man's helmet; the arm is aimed until the blade's
  // last tenth is at the top of the man's head, and the man is put where it falls.
  const footMark = i => ({ x: FOOT[i].x, z: FOOT[i].z, yaw: WEST, y: GY });
  let fall8 = null, contact8 = null, CUT8 = null, cut8 = () => ({}), cutHeight8 = null;
  const yul8 = s => M.yul.ride(P8.yul.at(s), { hands: 'left', path: P8.yul, extra: cut8(s) });
  if (yul.props.weapon) {
    now = TC8; sword(true);
    const headTop = () => { const r = A.resolve(FOOT[STRUCK].fig, footMark(STRUCK), FOOT[STRUCK].P.shieldBrace); pose(FOOT[STRUCK].fig, r, TC8, r.q); FOOT[STRUCK].fig.updateMatrixWorld(true); return FOOT[STRUCK].fig.head.localToWorld(v(0, .6, 0)).y; };
    const want = headTop() - .05, body = { lean: .2, twist: .3, tilt: -.5 }; cutHeight8 = want - GY;
    let out = [.5, -.85, .16];
    for (let n = 0; n < 8; n++) { CUT8 = cutPoses(yul, out, body); M.yul.ride(P8.yul.at(TC8), { hands: 'left', path: P8.yul, extra: CUT8.hit }); yul.updateMatrixWorld(true);
      const at = yul.props.weapon.localToWorld(v(0, yul.props.tip.position.y * .9, 0)), err = at.y - want; if (globalThis.process?.env?.RIDE_DEBUG) console.log(`  cut VIII: try ${n} out ${out.map(x => x.toFixed(2))}: the blade's last tenth at ${at.toArray().map(x => x.toFixed(2))}, the head's top at ${want.toFixed(2)}`); if (Math.abs(err) < .03) break; out = [out[0], out[1] - err / 1.6, out[2]]; }
    cut8 = cutAt(yul, CUT8, TC8);
    yul8(TC8); yul.updateMatrixWorld(true);
    const at = yul.props.weapon.localToWorld(v(0, yul.props.tip.position.y * .9, 0));
    // the man is put so that the top of his head (as he stands braced, leaning into his board) is under the blade's last tenth
    { FOOT[STRUCK].x = at.x; FOOT[STRUCK].z = at.z; const r = A.resolve(FOOT[STRUCK].fig, footMark(STRUCK), FOOT[STRUCK].P.shieldBrace); pose(FOOT[STRUCK].fig, r, TC8, r.q); FOOT[STRUCK].fig.updateMatrixWorld(true);
      const h = FOOT[STRUCK].fig.head.localToWorld(v(0, .6, 0)); FOOT[STRUCK].x += at.x - h.x; FOOT[STRUCK].z += at.z - h.z + .05; }
    for (let n = 0; n < 14; n++) {                                                    // his place moved until the blade is 3-7 cm in him
      const r = A.resolve(FOOT[STRUCK].fig, footMark(STRUCK), FOOT[STRUCK].P.shieldBrace); pose(FOOT[STRUCK].fig, r, TC8, r.q); FOOT[STRUCK].fig.updateMatrixWorld(true);
      const c = SF.contact(yul, FOOT[STRUCK].fig, { hands: false }); contact8 = c.depth; if (globalThis.process?.env?.RIDE_DEBUG) console.log(`  cut VIII: the man at ${FOOT[STRUCK].x.toFixed(2)}, ${FOOT[STRUCK].z.toFixed(2)}: depth ${(c.depth * 100).toFixed(1)} cm in his ${c.part}`);
      if (c.depth >= .03 && c.depth <= .07) break; FOOT[STRUCK].z -= (.05 - clamp(c.depth, -.5, .5)) * .8;
    }
    // a blade in a body ends a regular soldier where he stands: he drops, he is not thrown
    const r0 = A.resolve(FOOT[STRUCK].fig, footMark(STRUCK), FOOT[STRUCK].P.shieldBrace);
    // (cineActing.collapse, the sword rework's part A: a stumbled step back on one leg, then over backwards, flat 13 frames after the blow, no frame of it in the air)
    fall8 = A.collapse ? A.collapse(FOOT[STRUCK].fig, { at: TC8, kind: 'back', from: FOOT[STRUCK].P.shieldBrace, mark: footMark(STRUCK), dir: [1, -.2], ground: GY })
      : SF.knockdown(FOOT[STRUCK].fig, { at: TC8, from: [FOOT[STRUCK].x, FOOT[STRUCK].z], dir: [1, -.2], dist: .55, apex: .12, slide: .15, ground: GY, yaw: WEST, air: 8, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q } });
    impacts.push({ t: TC8, weight: 3, at: [FOOT[STRUCK].x, GY + 1.6, FOOT[STRUCK].z], dir: [1, -.3, 0], by: yul.name, to: FOOT[STRUCK].fig.name, res: 'hit', hero: true });
    for (const e of fall8.events ?? []) events.push({ n: e.kind === 'land' ? 12 : 4, low: .3, back: .2, size: .5, ...e });
  }
  const warp8 = hitStop(impacts.filter(i => i.t === TC8));
  // a man bowled over by a horse's shoulder: the rider of the southern lane passes him shoulder to shoulder; a shove throws a man, a blade does not
  const TB8 = (() => { let t = T8; while (t < HT.end && P8.a.sample(t).x < FOOT[BOWLED].x - .9 * R.paceOf(TROOP8[0].m.horse.size)) t += F; return frameAt(t); })();
  FOOT[BOWLED].z = LANE.a - (R.MODEL.barrelHalf * TROOP8[0].m.horse.size + .27);
  const rb0 = A.resolve(FOOT[BOWLED].fig, footMark(BOWLED), FOOT[BOWLED].P.shieldBrace);
  const bowl8 = SF.knockdown(FOOT[BOWLED].fig, { at: TB8, from: [FOOT[BOWLED].x, FOOT[BOWLED].z], dir: [.75, -.66], dist: 1.9, apex: .35, slide: .5, ground: GY, yaw: WEST, air: 10, from0: { x: rb0.x, z: rb0.z, yaw: rb0.yaw, y: GY, ...rb0.q } });
  impacts.push({ t: TB8, weight: 2, stop: 0, at: [FOOT[BOWLED].x, GY + 1.2, FOOT[BOWLED].z], dir: [1, 0, -.6], by: troopers[4].name, to: FOOT[BOWLED].fig.name, res: 'hit' });
  for (const e of bowl8.events ?? []) events.push({ n: e.kind === 'land' ? 14 : 5, low: .3, back: .2, size: .55, ...e });
  // Ren's arrow into the second man's board
  const boardOf = fig => { const f = fig.props.shield.userData.face ?? .185; return { min: [-.31, -f, -.47], max: [.31, -f + .06, .47] }; };
  const shieldPoint = (fig, at) => fig.props.shield.localToWorld(v(at[0], -(fig.props.shield.userData.face ?? .185), at[1]));
  const REL8 = AR.releaseAt(T8 + 35 * F), hits8 = [];
  const ren8Body = s => { const st = P8.ren.at(s); horses.ren.pose(st); return M.ren.keys(st, { hands: 'none', steady: smooth(REL8 - 30 * F, REL8 - 20 * F, s) * (1 - smooth(REL8 + 4 * F, REL8 + 14 * F, s)), path: P8.ren, extra: { twist: .5 } }); };
  const passAt = i => { const lz = Object.values(LANE).reduce((a, z) => (Math.abs(z - FOOT[i].z) < Math.abs(a - FOOT[i].z) ? z : a), 99), key = Object.keys(LANE).find(k => LANE[k] === lz), p = P8[key]; let t = T8; while (t < HT.end && p.sample(t).x < FOOT[i].x - 1.2) t += F; return { t, side: Math.sign(lz - FOOT[i].z) }; };
  const footActs = FOOT.map((m, i) => { const pass = passAt(i), P = m.P;
    return A.act(m.fig, { base: A.idle(31 + i * 7, { base: P.shieldBrace, kinds: ['shiftFoot', 'glance'], period: 1.2 + .1 * i }), beats: [
      { name: 'the board up', at: T8 + (6 + 4 * ((i * 5) % 3)) * F, wind: P.ready, hit: P.shieldBrace, anticipation: 2, top: 0, strike: 5, hold: 10, settle: 6, then: A.idle(32 + i * 7, { base: A.blendPose(P.shieldBrace, P.shieldCrush, .25 + .1 * (i % 2)), kinds: ['shiftFoot', 'glance'], period: 1.2 + .1 * i }), show: false },
      { name: 'they come through', at: pass.t, wind: P.shieldBrace, hit: A.addPose(P.shieldCrush, { twist: -.3 * pass.side, lean: .1 }), anticipation: 2, top: 0, strike: 4, hold: 12, settle: 10, then: A.idle(33 + i * 7, { base: A.addPose(P.shieldBrace, { twist: -.5 * pass.side, headYaw: -.5 * pass.side }), kinds: ['shiftFoot', 'glance'], period: 1.3 + .1 * i }), show: false }] }); });   // (a held pose was a statue by the second: the scout's FROZEN, 2026-12-17; cineActing idle(seed) over it)
  function footAt(i, s, t = s) {
    const m = FOOT[i];
    for (const [who, at, fn] of [[STRUCK, TC8, fall8], [BOWLED, TB8, bowl8]]) if (i === who && fn && s >= at) { const q = fn(s), { x, z, yaw, ...rest } = q, at0 = { x, z, yaw, phase: 0, stride: 0 }; pose(m.fig, at0, t, rest);
      const under = GY - lowestBody(m.fig, { headSink: 'rig' }).y; if (under > .012) pose(m.fig, at0, t, { ...rest, y: (rest.y ?? GY) + under - .004 });   // (a man struck down or bowled over lies on the ground, not in it: his shin was 32 cm under, 2026-12-16)
      return; }
    const st = i === ARROWED ? AR.stagger(hits8, s, { mass: 1, facing: WEST }) : { push: [0, 0], lean: 0, twist: 0, spine: 0, headPitch: 0 };
    const r = A.resolve(m.fig, { x: m.x + st.push[0], z: m.z, yaw: WEST, y: GY }, A.addPose(footActs[i](s), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch })); pose(m.fig, r, t, r.q);
  }
  const seq8 = KR.shots([{ release: REL8, speed: 52 + V8 * .9, target: s => (footAt(ARROWED, s), shieldPoint(FOOT[ARROWED].fig, [.06, .12])), stick: { part: FOOT[ARROWED].fig.props.shield, poseAt: s => footAt(ARROWED, s), box: boardOf(FOOT[ARROWED].fig), sink: .035 }, bodyAt: ren8Body, sink: .04, waiting: 1, beats: { take: false, set: 6, hold: 12 }, name: 'VIII: Ren, into the board',
    onSolved: sh => { hits8.push({ t: sh.flight.hit, dir: [1, 0], w: 1.1, side: .2 }); impacts.push({ t: sh.flight.hit, weight: 2, stop: 0, at: sh.to.toArray(), dir: [1, -.05, 0], by: 'ren', to: FOOT[ARROWED].fig.name, res: 'block' }); } }]);

  // ---- every arrow's flight, in the order they are loosed; then the falls that the arrows cause
  AR.solveShots([seq3, seq4, seq7, seq8]);
  const TH4 = frameAt(seq4.list[1].flight.hit + F * .49);                             // the first frame on which the arrow is in him: he leaves the saddle on it
  hunterCarry(P4s, TH4);
  fall4 = R.unseat(horses.south[1], S[1], P4s, { at: TH4, kind: 'side', side: -1, groundAt, seat: { hands: 'knot', extra: BOWARM } });
  declareFall('IV: the hunter', M.south[1], P4s, fall4, TH4, HT.ahead4 - F);
  dust(P4r, T4, HT.ahead4); dust(P4s, T4, HT.ahead4);
  function archer(t) { now = t; sword(false); const id = idAt(t); hunter4(t); if (id === 'struck4' || id === 'down4') { seq4.arrowsAt(t); if (id === 'down4') renCarry(P4r, t); } else seq4.at(t, renBody(t)); }
  audit.mounts.push({ name: 'IV: Ren', horse: horses.ren, rider: ren, from: T4, to: HT.ahead4 - F, hands: 'none', aims: AIM4, busy: () => ({ L: true, R: true }), shown: t => idAt(t) !== 'struck4' },
    { name: 'IV: the hunter', horse: horses.south[1], rider: S[1], riderUntil: TH4, from: T4, to: HT.ahead4 - F, hands: 'knot' });
  // (Act VII's falls)
  const TH7 = frameAt(seq7.list[0].flight.hit + F * .49);
  s5at(TH7); fall7d = R.unseat(south7[3].m.horse, S[5], P7s5, { at: TH7, kind: 'side', side: 1, groundAt, seat: { hands: 'none' } });
  const fallers7 = [faller(south7[0].m, south7[0].p, fall7a, s => ({ hands: 'none', extra: guard7a(s) })), faller(M.troop[1], north7[2].p, fall7c, () => ({ hands: 'reins' }))];
  declareFall('VII: the rider of the board', south7[0].m, south7[0].p, fall7a, 0, HT.line5 - F); declareFall('VII: the rider cut down', M.troop[1], north7[2].p, fall7c, 0, HT.line5 - F); declareFall('VII: the rider shot down', south7[3].m, P7s5, fall7d, 0, HT.line5 - F);
  for (const r of [...north7, ...south7]) dust(r.p, T7, HT.line5, .9);
  impacts.push({ t: blow7a.tc, weight: 3, stop: 0, at: blow7a.point.toArray(), dir: [1, 0, 0], by: yul.name, to: south7[0].m.rider.name, res: 'block' }, { t: blow7c.tc, weight: 3, stop: 0, at: blow7c.point.toArray(), dir: [-1, 0, 0], by: south7[2].m.rider.name, to: troopers[1].name, res: 'hit' });
  function clash(t) {
    now = t; sword(true); for (const f of S) armed(f, true);
    M.yul.ride(north7[0].p.at(t), { hands: 'left', path: north7[0].p, extra: cut7a(t) }); fallers7[0](t);
    M.troop[0].ride(north7[1].p.at(t), { path: north7[1].p, extra: R.duckKeys(duck7b(t), -1) }); south7[1].m.ride(south7[1].p.at(t), { hands: 'none', path: south7[1].p, extra: swing7b(t) });
    fallers7[1](t); south7[2].m.ride(south7[2].p.at(t), { hands: 'none', path: south7[2].p, extra: cut7c(t) });
    s5at(t); seq7.at(t, ren7Body(t));
    M.troop[2].ride(north7[4].p.at(t), { path: north7[4].p }); M.troop[3].ride(north7[5].p.at(t), { path: north7[5].p });
  }
  const A7 = [T7, HT.line5 - F];
  audit.mounts.push({ name: 'VII: Yul', horse: horses.yul, rider: yul, from: A7[0], to: A7[1], hands: 'left' }, { name: 'VII: the rider of the board', horse: south7[0].m.horse, rider: south7[0].m.rider, riderUntil: blow7a.tc, from: A7[0], to: A7[1], hands: 'none', busy: () => ({ L: true, R: true }) },
    { name: 'VII: rider0', horse: M.troop[0].horse, rider: troopers[0], from: A7[0], to: A7[1], hands: 'reins' }, { name: 'VII: the rider who cuts at him', horse: south7[1].m.horse, rider: south7[1].m.rider, from: A7[0], to: A7[1], hands: 'none', busy: () => ({ L: true, R: true }) },
    { name: 'VII: the rider cut down', horse: M.troop[1].horse, rider: troopers[1], riderUntil: blow7c.tc, from: A7[0], to: A7[1], hands: 'reins' }, { name: 'VII: the rider who cuts him', horse: south7[2].m.horse, rider: south7[2].m.rider, from: A7[0], to: A7[1], hands: 'none', busy: () => ({ L: true, R: true }) },
    { name: 'VII: Ren', horse: horses.ren, rider: ren, from: A7[0], to: A7[1], hands: 'none', aims: [[REL7 - 18 * F, REL7]], busy: () => ({ L: true, R: true }) }, { name: 'VII: the rider shot down', horse: south7[3].m.horse, rider: S[5], riderUntil: TH7, from: A7[0], to: A7[1], hands: 'none', busy: () => ({ L: true, R: true }) },
    { name: 'VII: rider2', horse: M.troop[2].horse, rider: troopers[2], from: A7[0], to: A7[1], hands: 'reins' }, { name: 'VII: rider3', horse: M.troop[3].horse, rider: troopers[3], from: A7[0], to: A7[1], hands: 'reins' });

  // getting off: pulled up and the rear done, the captain puts his sword up, swings his leg back over the croup and gets down on the near side
  const OFF8 = R.getOff(horses.yul, yul, P8.yul, { at: HT.off, groundAt });
  function foot(t) {
    now = t; const s = warp8(t), id = idAt(t); sword(t < HT.off); for (const f of footmen) armed(f, true);   // (the sword put up over the cut)
    for (let i = 0; i < FOOT.length; i++) footAt(i, s, t);
    const qOff = OFF8(s); if (qOff) { poser(yul)(qOff); OFF8.finish(qOff); for (const r of TROOP8) { r.m.horse.pose(r.p.at(s)); r.m.put(r.m.keys(r.p.at(s), { hands: r.hands, path: r.p })); } }
    else if (id !== 'arrow5') { yul8(s); for (const r of TROOP8) { r.m.horse.pose(r.p.at(s)); r.m.put(r.m.keys(r.p.at(s), { hands: r.hands, path: r.p })); } }
    if (id === 'line5') seq8.at(s, ren8Body(s)); else seq8.arrowsAt(s);                 // (he is in the first shot; his arrow is in the others)
  }
  sizes.getOff = { horse: horses.yul.size, drop: +OFF8.drop.toFixed(2), at: +OFF8.at.toFixed(2), land: +OFF8.land.toFixed(2), stand: +OFF8.stand.toFixed(2) };

  // ================================================================== In a hurry: getting off (round 03)
  // Two northern riders come in at a gallop with their swords out and pull up hard; each is off before his horse has
  // stopped (cineRide.getOff { quick: true, armed: true }: the left hand on the pommel, the leg over the croup, down the
  // horse's side on that hand, a drop in gravity's time, the knees giving) and runs on with his sword out; the horses
  // stop by themselves. The first rides the north's 1.42; the second is the captain on his tall 1.65 (the horse of his calm
  // dismount just before: he slides down its side on one hand before he lets go). West again, the lens on the south side.
  const [OX, OZ] = FIELD.hurryOff, OM = [M.troop[6], M.yul], OA = HT.hurryOff, OB = HT.hurryOff2;
  const OP = [
    path([[OA - .8, 71, OZ], [OA + .4, 52, OZ], [OA + 1.0, 44.5, OZ], [OA + 1.6, 39.5, OZ], [OA + 2.2, 36.5, OZ], [OA + 2.9, 35.2, OZ], [OA + 3.6, 35, OZ, { stop: true }], [HT.end + 1, 35, OZ]], OM[0].horse, { yaw0: QW, phase: .3, skids: [[OA + 1.1, OA + 3.0]] }),
    path([[OA + .9, 72, OZ - 8], [OB - .6, 18, OZ - 8], [OB, 9, OZ - 8], [OB + .6, 3, OZ - 8], [OB + 1.2, -.5, OZ - 8], [OB + 1.9, -2, OZ - 8], [OB + 2.6, -2.4, OZ - 8, { stop: true }], [HT.end + 1, -2.4, OZ - 8]], OM[1].horse, { yaw0: QW, phase: .7, skids: [[OB - .1, OB + 1.9]] }),
  ];
  // he lets go as soon as the horse has slowed enough for him to land running hard, not flat out (5.4 m/s; cineRide.QUICK.run allows 6.5): the first such frame of the pull-up
  const OFFQ = OM.map((m, i) => { for (let at = [OA + .8, OB - .5][i]; ; at += F) { try { const f = R.getOff(m.horse, m.rider, OP[i], { at: frameAt(at), quick: true, armed: true, groundAt, run: { speed: 4.6 } }); if (f.speed <= 5.4) return f; } catch (e) { if (!/would land at/.test(e.message) || at > HT.end) throw e; } } });
  OP.forEach((p, i) => dust(p, i ? OA + .9 : OA, HT.end, 1.1));
  const carryKeys = (m, st, p) => { const q = m.keys(st, { hands: 'left', path: p }); q.ikR = R.armedCarry(m.rider, q._seat.hipsW, st.yaw).toArray(); return q; };
  function hurryOff(t) { now = t; for (const f of [yul, ren, ...troopers, ...S]) armed(f, false); for (const m of OM) armed(m.rider, true);
    OM.forEach((m, i) => { const q = OFFQ[i](t); if (q) { poser(m.rider)(q); OFFQ[i].finish(q); return; }
      const st = OP[i].at(t); m.horse.pose(st); m.put(carryKeys(m, st, OP[i])); }); }
  OM.forEach((m, i) => audit.mounts.push({ name: `quick off: ${m.rider.name}`, horse: m.horse, rider: m.rider, from: OA, to: HT.end - F, hands: 'left' }));
  sizes.quickOff = OM.map((m, i) => ({ rider: m.rider.name, horse: m.horse.size, at: +OFFQ[i].at.toFixed(2), letGo: +OFFQ[i].release.toFixed(2), slide: +OFFQ[i].slide.toFixed(2), drop: +OFFQ[i].dropAt.toFixed(2), land: +OFFQ[i].land.toFixed(2), firstToGround: +(OFFQ[i].land - OFFQ[i].at).toFixed(2), horseAtLetGo: +OP[i].sample(OFFQ[i].dropAt).v.toFixed(2), landsAt: +OFFQ[i].speed.toFixed(2), fallSpeed: +OFFQ[i].landSpeed.toFixed(2), horseStops: +(() => { for (let t = OFFQ[i].land; t < HT.end + 1; t += F) if (OP[i].sample(t).v < .1) return t; return NaN; })().toFixed(2) }));
  audit.mounts.push({ name: 'VIII: Yul', horse: horses.yul, rider: yul, from: T8, to: HT.hurryOff - F, hands: 'left', shown: t => idAt(t) !== 'arrow5', clock: warp8 },
    { name: 'VIII: Ren', horse: horses.ren, rider: ren, from: T8, to: HT.hurryOff - F, hands: 'none', aims: [[REL8 - 20 * F, REL8]], busy: () => ({ L: true, R: true }), shown: t => idAt(t) === 'line5' },
    ...TROOP8.map(r => ({ name: `VIII: ${r.m.rider.name}`, horse: r.m.horse, rider: r.m.rider, from: T8, to: HT.hurryOff - F, hands: 'reins', shown: t => idAt(t) !== 'arrow5', clock: warp8 })));

  /**
   * Where a blow from one saddle lands on a rider who comes the other way. They ride at each other on two lines, each with the
   * other on his sword side. The blow is a blade held out and ridden into him: the attacker's arm is straight out to his sword
   * side (and down or up to what it meets: the two saddles need not be at one height), the blade on the arm's line, so it lies
   * ACROSS the board the other holds up before him (or across his chest) and never points at it. On the frame of the blow the
   * other's line is moved ALONG their way until the blade is 0-3 cm past the board's face (3-7 cm in a body), and ACROSS it until
   * what is struck is two thirds of the way along the blade: nobody types where a blow lands. def.mk(dz, dx) makes the other's
   * route moved dz and dx in the world. -> { tc, defPath, poses, depth, after, point, lane }
   */
  function solveBlow({ atk, def, on = 'board', near }) {
    const want = on === 'board' ? .015 : .05, ok = on === 'board' ? [0, .03] : [.03, .07], aF = atk.m.rider, dF = def.m.rider, tc = frameAt(near);
    let out = [.985, .03, .17], dz = 0, dx = 0, res = null, held = false; now = tc;
    // the lane: the two horses may come no nearer than cineRide.passLane (their riders' feet and stirrups clear); where the blade
    // cannot reach across it (a man on a much bigger or smaller horse), the attacker leans out of the saddle to his sword side instead
    const least = lane(atk.m, def.m), A00 = atk.p.sample(tc), D00 = def.mk(0, 0).sample(tc), RX = Math.cos(A00.yaw), RZ = -Math.sin(A00.yaw), lane0 = (D00.x - A00.x) * RX + (D00.z - A00.z) * RZ;
    const body = { lean: .08, twist: .12, tilt: -.04 }, guardKeys = on === 'board' ? BRACE : {}, make = () => cutPoses(aF, out, body, on === 'board' ? [.5, .55, -.66] : null);
    let poses = make();
    for (let n = 0; n < 16; n++) {
      const dp = def.mk(dz, dx);
      def.m.ride(dp.at(tc), { path: dp, ...def.o(tc), extra: guardKeys }); dF.updateMatrixWorld(true);
      atk.m.ride(atk.p.at(tc), { path: atk.p, ...atk.o, extra: poses.hit }); aF.updateMatrixWorld(true);
      const A0 = atk.p.sample(tc), fx = -Math.sin(A0.yaw), fz = -Math.cos(A0.yaw), rx = Math.cos(A0.yaw), rz = -Math.sin(A0.yaw);       // the attacker's way, and his right
      const len = aF.props.tip.position.y, mid = aF.props.weapon.localToWorld(v(0, len * .66, 0));
      const target = on === 'board' ? dF.props.shield.localToWorld(v(0, -(dF.props.shield.userData.face ?? .185), 0)) : dF.chest.localToWorld(v(0, .28, -(dF.spec?.torso?.size?.[2] ?? .3) / 2));
      const c = SF.contact(aF, dF, on === 'board' ? { on: 'board' } : { hands: false, parts: ['chest'] });
      const side = (target.x - mid.x) * rx + (target.z - mid.z) * rz, fore = (target.x - mid.x) * fx + (target.z - mid.z) * fz, high = target.y - mid.y;
      res = { tc, defPath: dp, poses, depth: c.depth, over: c.over ?? true, point: (c.point ?? mid).clone(), u: c.u, moved: [dz, dx], high };
      if (globalThis.process?.env?.RIDE_DEBUG) console.log(`  blow on ${dF.name} ${on}: try ${n} moved ${dz.toFixed(3)} across, ${dx.toFixed(3)} along: depth ${(c.depth * 100).toFixed(1)} cm, over ${c.over}, at ${c.u} of the blade; the target ${(side * 100).toFixed(0)} cm to the side of, ${(fore * 100).toFixed(0)} cm ahead of and ${(high * 100).toFixed(0)} cm over the blade's two-thirds point`);
      if (Math.abs(side) < (held ? .14 : .05) && Math.abs(high) < .06 && c.depth >= ok[0] && c.depth <= ok[1] && (c.over ?? true)) break;
      if (Math.abs(high) >= .06 && n < 9) { out = [out[0], out[1] + high / 1.5, out[2]]; poses = make(); continue; }      // the arm up or down to the height of what it meets (the saddles may be at two heights)
      const along = (c.over ?? true) && Number.isFinite(c.depth) && c.depth > -.3 ? c.depth - want : -(fore + want);                  // how far the other is to go on along the attacker's way
      dz += -side * rz + along * fz; dx += -side * rx + along * fx;
      const lat = lane0 + dz * RZ + dx * RX; if (lat < least) { const deficit = least - lat; dz += deficit * RZ; dx += deficit * RX; held = true; if (body.tilt > -.7) { body.tilt = Math.max(-.7, body.tilt - deficit * .9); body.lean = Math.min(.3, body.lean + deficit * .2); poses = make(); } }
    }
    // the lane they pass on (the two horses' middle lines apart at the blow) and the least they may: cineRide.passLane
    { const a = atk.p.sample(tc), d = res.defPath.sample(tc); res.lane = +Math.hypot((d.x - a.x) * Math.cos(a.yaw) - (d.z - a.z) * Math.sin(a.yaw), 0).toFixed(3); res.least = +lane(atk.m, def.m).toFixed(3); res.heights = [+atk.m.horse.size, +def.m.horse.size]; }
    return res;
  }

  const direct = Object.fromEntries(Object.entries({ sizes: sizes0, hurryOn, gaits, rider, dodge, archer, troop, joust, clash, foot, hurryOff }).map(([k, f]) => [k, t => { resetDrops(); f(t); }]));
  const hide = { sizes: [seq3, seq4, seq7, seq8], hurryOn: [seq3, seq4, seq7, seq8], hurryOff: [seq3, seq4, seq7, seq8], gaits: [seq3, seq4, seq7, seq8], rider: [seq3, seq4, seq7, seq8], dodge: [seq4, seq7, seq8], archer: [seq3, seq7, seq8], troop: [seq3, seq4, seq7, seq8], joust: [seq3, seq4, seq7, seq8], clash: [seq3, seq4, seq8], foot: [seq3, seq4, seq7] };
  for (const [sc, fn] of Object.entries(direct)) direct[sc] = t => { for (const f of [...S, ...footmen]) if (f.props.shield) f.props.shield.visible = true; for (const f of troopers) armed(f, false); RIDER0.userData.afoot = false; fn(t); for (const q of hide[sc]) q.hideArrows(); };

  // ================================================================== the cameras
  // Each is placed from the measures of the mount it frames (ms(m): ears, saddle, the rider's chest, shoulders, eyes and head;
  // the horse's length): a lens that framed a rider's head on round 01's horse frames it on any horse.
  const cam = (pos, look, fov = 38, o = {}) => ({ pos: v(...pos), look: v(...look), fov, roll: 0, ...o });
  const u = (t, id) => t - HT[id];
  const beside = (p, id, o) => travelCam(t => p.sample(t), { ground: GY, from: HT[id], gain: 0, ...o });
  const s2 = t => P2.sample(t), s5 = t => P5[0].sample(t), y8 = t => P8.yul.sample(warp8(t));
  const hitsOn = name => impacts.filter(i => i.to === name);
  const ARROW3 = seq3.list[0].to, SPOT4 = fall4.spot, SPOT6 = fall6.spot, XC6 = PY6.sample(TC6).x;
  const Y = ms(M.yul), hY = Y.head, L0 = ms(LINE0[1]), BIG0 = ms(big0), Hn = ms(M.south[1]), Hr = ms(M.ren), Hc = ms(M.south[0]), Hs = ms(M.south[3]), H3 = ms(M.troop[3]), Ht0 = ms(M.troop[0]);
  // (a group: the lengths of its biggest horse; round 01's troop was 2.4 m a length)
  const Lb = BIG5;
  const fovAll = (m, dist, k = 1.25) => fovFor(ms(m).head * k, dist);
  // Act 0: abreast, the smallest nearest the lens
  const SPAN0 = Math.abs(Z0[2] - Z0[0]) + 2 * BIG0.width, D0 = Math.max(BIG0.head * .62 / Math.tan(20 * PI / 180), (SPAN0 / 2 + .6) / (Math.tan(20 * PI / 180) * 16 / 9));
  const W8 = (() => { horses.yul.pose(P8.yul.at(OFF8.at)); const bq = horses.yul.body.getWorldQuaternion(new T.Quaternion()); return { seat: horses.yul.seatWorld(), fwd: v(0, 0, -1).applyQuaternion(bq).setY(0).normalize(), near: v(-1, 0, 0).applyQuaternion(bq).setY(0).normalize() }; })();
  const cams = {
    // getting on: a three-quarter medium from the near side (his foot, the spring, the climb), then closer on the saddle (the leg over, the seat)
    on: t => { const k = u(t, 'on'), S0 = ms(small0), c = v(ON0.spot[0], 0, ON0.spot[1]).addScaledVector(W0.fwd, -.6); return cam(c.clone().addScaledVector(W0.near, 5.2 - .25 * k).addScaledVector(W0.fwd, 2.4).setY(GY + .55 * S0.head).toArray(), c.clone().addScaledVector(W0.near, -.3).setY(GY + .5 * S0.head).toArray(), 40); },
    onSeat: t => { const k = u(t, 'onSeat'), c = v(ON0.spot[0], 0, ON0.spot[1]); return cam(c.clone().addScaledVector(W0.fwd, -(4.4 - .3 * k)).addScaledVector(W0.near, 1.1).setY(GY + 1.5).toArray(), W0.seat.clone().addScaledVector(W0.near, .3).addScaledVector(W0.fwd, -.2).setY(GY + 1.9).toArray(), 50); },   // (he faces the tail as he climbs: behind the saddle on the near side, at his chest's height, the lens has his face three-quarters on from the foot in the stirrup to the leg over the croup, and holds 0-3.9 m: his feet on the ground, the stirrup, his head pressed up over the saddle, and the head of the rider on the 1.68 beyond)
    sizes: t => { const k = u(t, 'sizes'), zm = (Z0[0] + Z0[2]) / 2; return cam([FIELD.lineup[0] + D0 * (1.4 - .06 * k), GY + .4 * BIG0.head, zm - .36 * D0], [FIELD.lineup[0], GY + .45 * BIG0.head, zm - .05], 40); },
    pace: beside(P0[1], 'pace', { side: -1, dist: 1.6 * D0 * .55 + Math.abs(Z0[0] - Z0[1]), height: .45 * BIG0.head, lookUp: .45 * BIG0.head, fov: 38, ahead: 1.9 * D0 * .55, gain: -.6, aim: 1 }),
    // I: from the side, travelling with the horse, the lens at the height of its back so every hoof is over the ground line; then at the hooves
    // (the rider's head in the picture under the caption: the lens looks at 0.53 of the rider's height and stands 2.2-2.6 of it off the line)
    walk: beside(P1, 'walk', { side: 1, dist: 2.2 * hY, height: .4 * hY, lookUp: .53 * hY, fov: 33, ahead: .25 * Y.length }),
    trot: beside(P1, 'trot', { side: 1, dist: 2.3 * hY, height: .4 * hY, lookUp: .53 * hY, fov: 33, ahead: .33 * Y.length }),
    canter: beside(P1, 'canter', { side: 1, dist: 2.4 * hY, height: .38 * hY, lookUp: .53 * hY, fov: 33, ahead: .41 * Y.length }),
    gallop: beside(P1, 'gallop', { side: 1, dist: 2.6 * hY, height: .37 * hY, lookUp: .53 * hY, fov: 33, ahead: .5 * Y.length }),
    hooves: beside(P1, 'hooves', { side: 1, dist: 1.83 * Y.top, height: .11 * Y.top, lookUp: .25 * Y.top, fov: 42, ahead: 1.08 * Y.length, gain: -.3 * R.gaitSpeed('gallop', horses.yul.size) }),
    // II
    start: t => cam([X2 + (1.81 + .29 * u(t, 'start')) * hY, GY + .26 * hY, Z2 + 1.61 * hY], [lerp(X2, s2(t).x, .8) + .13 * hY, GY + .52 * hY, Z2], 40),
    charge: t => { const s = s2(t), k = u(t, 'charge'); return cam([s.x + (2.45 - .35 * k) * hY, GY + .23 * hY, s.z + .48 * hY], [s.x, GY + .48 * hY, s.z], 36); },
    turn: t => cam([X2 + 30 * pY, GY + .48 * hY, Z2 - (9.5 + .3 * u(t, 'turn')) * pY], [s2(t).x, GY + .48 * hY, s2(t).z], 31),
    stop: t => cam([SP2[0] + (.9 - .1 * u(t, 'stop')) * hY, GY + .27 * hY, SP2[1] + 2.0 * hY], [lerp(s2(t).x, SP2[0], .55), GY + .45 * hY, SP2[1]], 38),
    rear: t => cam([SP2[0] - .9 * hY, GY + .18 * hY, SP2[1] + (1.55 - .065 * u(t, 'rear')) * hY], [SP2[0] - .03 * hY, GY + (.61 + .03 * u(t, 'rear')) * hY, SP2[1]], 44),
    // III: over the hunter at the hunted; the captain's face as he looks back; the bow; the duck; the arrow in the ground
    hunted: t => { const s = PS3.sample(t); return cam([s.x - 1.16 * Hn.head, GY + Hn.head - .1, s.z + .5 * (Z3S - Z3)], [s.x + 14, GY + .61 * hY, s.z - .5 * (Z3S - Z3)], 40); },
    glance: beside(PY3, 'glance', { side: 1, dist: 2.4, height: Y.eyes - .7, lookUp: Y.eyes - .35, fov: 34, ahead: 3.6, aim: 1 }),
    drawn: beside(PS3, 'drawn', { side: -1, dist: 2.2, height: Hn.eyes - .8, lookUp: Hn.eyes - .4, fov: 36, ahead: 4.2, aim: 1 }),
    duck: beside(PY3, 'duck', { side: 1, dist: 3.0, height: Y.chest - .4, lookUp: Y.chest + .05, fov: 30, ahead: 4.6, aim: 1 }),
    stuck: impactCam(t => cam([ARROW3.x - 2.4 + .3 * u(t, 'stuck'), GY + .35, ARROW3.z + 1.7], [ARROW3.x, GY + .45, ARROW3.z], 40), impacts.filter(i => i.by === S[1].name)),
    // IV
    draw3: beside(P4r, 'draw3', { side: -1, dist: 2.3, height: Hr.eyes - .8, lookUp: Hr.eyes - .4, fov: 36, ahead: 4.4, aim: 1 }),
    loose3: t => { const s = P4r.sample(RELT[0]); return cam([s.x - 6.5 + 1.2 * u(t, 'loose3'), GY + .94 * Hr.head, Z4 + 5.6], [lerp(s.x, BUTT[0].x, .45), GY + .55 * Hr.head, lerp(Z4, BUTT[0].z, .45)], 40); },
    hit3: impactCam(t => cam([BUTT[0].x - 1.9 + .25 * u(t, 'hit3'), GY + 1.45, BUTT[0].z + 2.5], [BUTT[0].x + .05, GY + 1.25, BUTT[0].z], 36), hitsOn('mark 1')),
    rear3: beside(P4r, 'rear3', { side: -1, dist: 4.4, height: Hr.eyes - .9, lookUp: Hr.eyes - .5, fov: 36, ahead: 2.6, aim: 1 }),
    struck4: impactCam(beside(P4s, 'struck4', { side: 1, dist: 1.23 * Hn.head, height: Hn.chest - .65, lookUp: Hn.chest - .25, fov: 40, ahead: 1.48 * Hn.head, aim: 1 }), hitsOn(S[1].name)),
    down4: impactCam(t => cam([SPOT4[0] + 4.6, GY + .6, SPOT4[2] + 3.4 - .2 * u(t, 'down4')], [SPOT4[0] - 1.2, GY + .7, SPOT4[2]], 42), impacts.filter(i => i.by === S[1].name && i.to === 'the ground')),
    // V: the troop, in the lengths of its biggest horse
    ahead4: t => { const s = s5(t), k = u(t, 'ahead4'); return cam([s.x + (3.94 - .37 * k) * Lb, GY + .33 * Y.top, s.z + .54 * Lb], [s.x - 1.04 * Lb, GY + .52 * hY, s.z], 44); },
    under4: (() => { // among the hooves: the lens on the ground where the lead has passed, between two of the troop's lines, looking back at the rows to come
      const tp = HT.under4 + .48, s = s5(tp), rights = SLOTS.map(sl => sl.right ?? 0).sort((a, b) => a - b); let best = 0, room = -1; for (let i = 0; i < rights.length - 1; i++) { const g = rights[i + 1] - rights[i]; if (g > room && Math.abs(rights[i] + g / 2) < 2 * Lb) { room = g; best = rights[i] + g / 2; } }
      const rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw), fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw), P = [s.x + rx * best, s.z + rz * best];
      return t => cam([P[0] + fx * .3 * u(t, 'under4'), GY + .1 * Y.top, P[1] + fz * .3 * u(t, 'under4')], [P[0] - fx * 4.35 * Lb, GY + .61 * Y.top, P[1] - fz * 4.35 * Lb], 50); })(),
    above4: t => { const s = s5(t); return cam([s.x - 2.07 * Lb, GY + 7.04 * Lb, s.z + 4.14 * Lb], [s.x - 2.28 * Lb, GY + .5, s.z + .17 * Lb], 40); },
    wheel4: t => { const s = s5(t), F0 = FIELD.troop; return cam([F0[0] + 54 * q5, GY + .42 * hY, F0[1] - (5 + .5 * u(t, 'wheel4')) * q5], [lerp(s.x, F0[0] + 40 * q5, .4), GY + .45 * hY, lerp(s.z, F0[1] - 12 * q5, .4)], 42); },
    // VI: both in one frame; the champion's board coming up; past the captain's shoulder at the blow; the fall from the side; afterwards
    closing6: t => { const s0 = PY6.sample(HT.closing6); return cam([s0.x - 4.5 * hY, GY + (1.03 - .13 * u(t, 'closing6')) * hY, ZY6 + 1.48 * hY], [XC6, GY + .48 * hY, ZY6 - .68 * hY], lerp(21, 17.5, u(t, 'closing6'))); },
    face6: t => { const s = PS6.sample(warp6(t)); return cam([s.x - (2.52 - .39 * u(t, 'face6')) * Hc.head, GY + .24 * Hc.head, s.z + .48 * Hc.head], [s.x, GY + .55 * Hc.head, s.z], 36); },
    pass6: impactCam(t => { const s = PY6.sample(warp6(t)); return cam([s.x - 1.19 * hY, GY + Y.shoulders + .08, s.z - .44 * hY], [s.x + .77 * hY, GY + Hc.chest - .1, s.z + .6 * (ZS6 - ZY6)], 40); }, hitsOn(S[0].name)),
    fall6: impactCam(t => cam([SPOT6[0] - .6 + .4 * u(t, 'fall6'), GY + .19 * Hc.head, ZS6 + 2.1 * Hc.head], [SPOT6[0] - .6, GY + .34 * Hc.head, ZS6], 42), impacts.filter(i => i.by === S[0].name)),
    on6: t => cam([SPOT6[0] + 3.4 - .3 * u(t, 'on6'), GY + 1.45, SPOT6[2] + 2.9], [SPOT6[0] - 2.2, GY + .45, SPOT6[2] - .5], 40),
    // VII
    groups7: t => { const zl = (laneOf(M.south[3]) + laneOf(M.troop[1])) / 2; return cam([FIELD.clash[0] - 2, GY + (.56 + .08 * u(t, 'groups7')) * Hs.top, zl], [FIELD.clash[0] + 40, GY + .84 * Hs.top, zl], 14); },
    fronts7: beside(north7[0].p, 'fronts7', { side: 1, dist: 4.35 * Lb, height: .46 * Y.top, lookUp: .52 * hY, fov: 44, ahead: .62 * Lb }),
    first7: impactCam(t => { const s = north7[0].p.sample(t), zs = laneOf(M.south[3]); return cam([s.x - 1.19 * hY, GY + Y.shoulders + .08, s.z - .44 * hY], [s.x + .77 * hY, GY + Hs.chest - .1, s.z + .6 * (zs - s.z)], 40); }, hitsOn(south7[0].m.rider.name)),
    clash7: (() => { const zl = laneOf(M.troop[3]) + 1.52 * H3.head, zm = ZC + 1, d = zl - zm, tallest = Math.max(...R7.map(r => ms(r[0]).head)); return impactCam(t => cam([FIELD.clash[0] - 1 + .3 * u(t, 'clash7'), GY + .28 * Math.max(...R7.map(r => r[0].horse.measure.top)), zl], [FIELD.clash[0] - 1, GY + .45 * tallest, zm], fovFor(tallest * 1.35, d)), impacts.filter(i => i.t > blow7a.tc && i.t < HT.after7)); })(),
    after7: t => cam([FIELD.clash[0] - 7 + .5 * u(t, 'after7'), GY + 1.6, ZC + .5 * (Z7.at(-1) - Z7[0])], [FIELD.clash[0] + 1, GY + .6, ZC], 46),
    // VIII
    line5: t => { const zm = (LZ[0] + LZ[5]) / 2; return cam([LX + 3.6, GY + 1.25 + .1 * u(t, 'line5'), zm + 2.9], [LX - 9, GY + 1.5, zm - .6], 44); },
    arrow5: impactCam(t => cam([LX - 2.9 + .2 * u(t, 'arrow5'), GY + 1.25, FOOT[ARROWED].z + 1.8], [LX + .1, GY + 1.25, FOOT[ARROWED].z], 34), hitsOn(footmen[ARROWED].name)),
    // past the captain's sword shoulder at the struck man's face: the lens stands west of the man, a little to his shield side; the horse comes past it on the left.
    // It looks half way up from the man's face to the captain's shoulder, so the blade that comes down from that saddle is in the picture.
    cut5: impactCam(t => { const lookY = GY + (.6 * 1.85 + .4 * Y.shoulders), d = 6.6 - .5 * u(t, 'cut5'), side = FOOT[STRUCK].z - LANE.yul; return cam([FOOT[STRUCK].x - d, GY + 1.75, FOOT[STRUCK].z + side * 1.4], [FOOT[STRUCK].x - .1, lookY, FOOT[STRUCK].z - .3 * side], Math.max(38, fovFor((Y.shoulders + .5 - 1.2) * 1.2, d))); }, hitsOn(footmen[STRUCK].name)),
    bowl8: impactCam(t => cam([FOOT[BOWLED].x - 4.6 + .4 * u(t, 'bowl8'), GY + 1.0, FOOT[BOWLED].z - 3.4], [FOOT[BOWLED].x + .6, GY + 1.2, FOOT[BOWLED].z + .2], 44), hitsOn(footmen[BOWLED].name)),
    // getting off: a three-quarter medium from the near side (the leg over, the slide down), then closer on where he lands and stands
    off: t => { const k = u(t, 'off'), Y8 = ms(M.yul); return cam(W8.seat.clone().addScaledVector(W8.near, 7.4 - .3 * k).addScaledVector(W8.fwd, 2.7).setY(GY + .56 * Y8.head).toArray(), W8.seat.clone().addScaledVector(W8.near, .5).setY(GY + .56 * Y8.head).toArray(), 42); },   // (his head 4.4 m up on the 1.9: the picture's top at 5.2)
    offClose: t => { const k = u(t, 'offClose'), Y8 = ms(M.yul), c = W8.seat.clone().addScaledVector(W8.near, Y8.barrelHalf + .3); return cam(c.clone().addScaledVector(W8.near, 4.3 - .2 * k).addScaledVector(W8.fwd, 1.8).setY(GY + .55 * Y8.back + .2).toArray(), c.clone().addScaledVector(W8.fwd, .1).setY(GY + .55 * Y8.back + .4).toArray(), 46); },   // (hanging from the saddle his hands are at its top, Y8.back: the picture holds them and his feet)
    // in a hurry, getting on: the whole of it from the near side, wide enough for the run in and the leg over, panning as he goes; then nearer the second
    // man's hands and spring, travelling with his horse as it walks (both: the standing man's feet to the seated man's head)
    hurry: t => { const Hq = ms(QM[0]), x = QP[0].sample(t).x, k = smooth(QON[0].seated - .2, QON[0].seated + 1.6, t), lx = lerp(QX - .2, Math.max(x + 1.2, QX - 24), k), up = .5 * Hq.head; return cam([QX + 2.2, GY + up + .25, QZ + 8.2], [lx, GY + up + .1, QZ - 1.2 * k], fovFor(Hq.head * 1.35, 8.2)); },
    hurry2: t => { const Hq = ms(QM[1]), xs = QP[1].sample(brake(t, QON[1].seated + .1)).x, x = QP[1].sample(t).x, k = smooth(QON[1].seated + .1, QON[1].seated + 1.2, t), up = .48 * Hq.head; return cam([xs + 1.3, GY + up + .05, QZ2 + 6.8], [lerp(xs - .2, x + .5, k), GY + up, QZ2 + .4], fovFor(Hq.head * 1.3, 6.8)); },
    // in a hurry, getting off: the first rider from his gallop in to his run, the lens turning with him; then nearer the second, from his hand on the pommel to the landing
    hurryOff: (() => { const Hq = ms(OM[0]), L0 = OFFQ[0], xl = (OP[0].sample(L0.release).x + L0.spot[0]) / 2; return t => { const xh = OP[0].sample(t).x, r = L0.track(Math.max(t, L0.land)), k = smooth(L0.at - .2, L0.release + .3, t), k2 = smooth(L0.dropAt, L0.land + .8, t), up = .5 * Hq.head; return cam([lerp(xh + 2.6, xl + 1.6, k), GY + up + .2, OZ + 9.4], [lerp(lerp(xh - .3, xl - .3, k), r.x + .4, k2), GY + up, lerp(OZ + .6, r.z, k2)], fovFor(Hq.head * 1.45, 9.4)); }; })(),   // (travelling with the horse as it comes in, settling where he will land, then turning with him as he runs)
    hurryOff2: (() => { const Hq = ms(OM[1]), L1 = OFFQ[1], xl = L1.spot[0]; return t => { const xh = OP[1].sample(Math.min(t, L1.dropAt)).x, r = L1.track(Math.max(t, L1.land)), k = smooth(L1.at, L1.dropAt, t), k2 = smooth(L1.land, L1.land + 1.1, t), lx = lerp(lerp(xh, xl, k), r.x + .3, k2), up = .5 * Hq.head; return cam([lerp(xh, xl, k) + 1.2 - .6 * k2, GY + up + .1, OZ - 8 + 7.2], [lx - .2, GY + up + .1, lerp(OZ - 8 + .7, r.z, k2)], fovFor(Hq.head * 1.3, 7.2)); }; })(),
    held5: t => { const e = P8.yul.sample(HT.end); return cam([e.x + (1.68 - .1 * u(t, 'held5')) * hY, GY + .23 * hY, e.z + 1.35 * hY], [lerp(y8(t).x, e.x, .7), GY + .68 * hY, e.z], 40); },
  };
  const SUBJECT = { on: [RIDER0], onSeat: [RIDER0], off: [yul], offClose: [yul], hurry: [QM[0].rider], hurry2: [QM[1].rider], hurryOff: [OM[0].rider], hurryOff2: [OM[1].rider], sizes: [troopers[0]], pace: [troopers[0]], walk: [yul], trot: [yul], canter: [yul], gallop: [yul], hooves: [yul], start: [yul], charge: [yul], turn: [yul], stop: [yul], rear: [yul], hunted: [S[1], yul], glance: [yul], drawn: [S[1]], duck: [yul], stuck: [yul],
    draw3: [ren], loose3: [ren], hit3: [ren], rear3: [ren], struck4: [S[1]], down4: [S[1]], ahead4: [yul, ren], under4: [yul], above4: [yul], wheel4: [yul, ren], closing6: [yul, S[0]], face6: [S[0]], pass6: [S[0], yul], fall6: [S[0]], on6: [S[0]],
    groups7: [south7[0].m.rider], fronts7: [yul], first7: [south7[0].m.rider, yul], clash7: [troopers[1], S[5]], after7: [troopers[1]], line5: [footmen[STRUCK], footmen[ARROWED]], arrow5: [footmen[ARROWED]], cut5: [footmen[STRUCK], yul], bowl8: [footmen[BOWLED]], held5: [yul] };
  const shots = CUT.map(s => ({ at: s.at, scene: s.scene, name: s.name, id: s.id, cam: cams[s.id], subject: SUBJECT[s.id] }));

  // ---- what followed from the sizes (the delivery's table, and the study's print)
  Object.assign(sizes, { speeds: { lineup: +V0.toFixed(2), hunted: +V3.toFixed(2), archer: +V4.toFixed(2), troop: +V5.toFixed(2), joust: +V6.toFixed(2), clash: +V7.toFixed(2), foot: +V8.toFixed(2) },
    lanes: { joust: { lane: blow6.lane, least: blow6.least }, clashBoard: { lane: blow7a.lane, least: blow7a.least }, clashBody: { lane: blow7c.lane, least: blow7c.least }, clash: Z7.map((z, i) => [R7[i][0].rider.name, R7[i][0].horse.size, +z.toFixed(2)]), foot: Object.fromEntries(Object.entries(LANE).map(([k, z]) => [k, +z.toFixed(2)])), footmen: FOOT.map(f => +f.z.toFixed(2)) },
    contactHeights: { joust: +(blow6.point.y - GY).toFixed(2), clashBoard: +(blow7a.point.y - GY).toFixed(2), clashBody: +(blow7c.point.y - GY).toFixed(2), foot: cutHeight8 === null ? null : +cutHeight8.toFixed(2) }, falls: fallHeights });

  return { direct, shots, cams, cuts: CUT.map(s => s.at), events, impacts, audit, sizes, mounts: M, paths: { P0, P1, P2, PY3, PS3, P4r, P4s, P5, PY6, PS6, north7, south7, P8, QP, OP }, hurry: { on: QON, off: OFFQ, onRiders: QM.map(m => m.rider), offRiders: OM.map(m => m.rider) }, seqs: [seq3, seq4, seq7, seq8], archers: { ren: KR, hunter: KS1 }, butts, warps: { warp6, warp8 }, falls: { fall4, fall6, fall7a, fall7c, fall7d },
    times: { T0, T2, SKID2, REAR2, T3, REL3, T4, RELT, AIM4, TH4, T5, T6, TC6, T7, TC7: [blow7a.tc, TD7, blow7c.tc, TH7], T8, TC8, TB8, REL8,
      contacts: { 'VI: the captain on the champion\'s board': blow6.depth, 'VII: the captain on a board': blow7a.depth, 'VII: a southern blade in a northern rider': blow7c.depth, 'VIII: the captain\'s blade in the man on foot': contact8 },
      release: Object.fromEntries([...seq3.list, ...seq4.list, ...seq7.list, ...seq8.list].map(sh => [sh.name, [+sh.release.toFixed(3), +sh.flight.hit.toFixed(3)]])) },
    marks: { BUTT, FOOT, LX, LZ, LANE, STRUCK, ARROWED, BOWLED, SLOTS, ARROW3, SPOT4, SPOT6, Z0, Z7, LINE0: LINE0.map(m => m.rider.name) }, hideArrows: () => { for (const q of [seq3, seq4, seq7, seq8]) q.hideArrows(); } };
}

/** A mark for an archer: a square straw butt on two posts, a board 1 m across whose face is 1.25 m up; flat colours, one draw call. Its face looks along its +z. */
export function makeButt() {
  const b = R.mergedBoxes().add([1, 1, .16], [0, 1.25, 0], '#c8a85a').add([.62, .62, .02], [0, 1.25, .085], '#e8e0cc').add([.3, .3, .02], [0, 1.25, .098], '#a03a2a')
    .add([.1, 1.8, .1], [-.42, .9, -.14], '#5a3c22').add([.1, 1.8, .1], [.42, .9, -.14], '#5a3c22').add([.1, 1.5, .1], [0, .7, -.5], '#5a3c22', [.55, 0, 0]);
  const g = new T.Group(), m = new T.Mesh(b.geometry(), R.rideMaterial()); m.castShadow = m.receiveShadow = true; g.add(m); return g;
}
