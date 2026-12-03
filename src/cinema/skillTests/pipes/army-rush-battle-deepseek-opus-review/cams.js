// The Hammer and Anvil · every lens of the 46 shots (ANNOTATED_STORY.md section 3), placed from the plan's bearings and
// distances and from the horse kit's own measures (mountMeasure), never from metres typed for one horse's size.
import * as T from 'three';
import { frameFor, pushIn, truck, travelCam as travel, whipIn, whipSmear, smearOf } from '../../../cineShots.js';
import { T as TIMES, lensAt, BAND, GY, D2R } from './plan.js';
import * as R from '../../../cineRide.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => V(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
const RIGHT = yaw => [Math.cos(yaw), -Math.sin(yaw)];
const FWD = yaw => [-Math.sin(yaw), -Math.cos(yaw)];

/** A lens on the band: `beta` degrees from its middle, `D` away, `up` above the snow, looking at the band. */
function bandCam(B, { t0 = 0, push = 0, rise = 0, truck: across = 0, lookUp = null, drift = null }) {
  return (t, k) => {
    const dt = t - t0, D = B.D * (1 - push * dt), up = B.up + rise * dt;
    const pos = V(...lensAt(B.M, B.beta, D), GY + up);
    const mid = V(B.M[0], GY + (lookUp ?? 1.35), B.M[1]);
    if (across) { const r = [-Math.cos(B.beta * D2R), Math.sin(B.beta * D2R)]; pos.x += r[0] * across * dt; pos.z += r[1] * across * dt; }
    if (drift) { pos.x += drift[0] * (t - t0); pos.z += drift[1] * (t - t0); }
    return { pos, look: mid, fov: B.fov, roll: 0 };
  };
}
/** A lens that travels with a moving band whose middle is `midAt(t)`. */
function movingBand(midAt, { beta, D, up, fov, t0 = 0, push = 0, rise = 0, lookUp = 1.35 }) {
  return (t, k) => {
    const M = midAt(t), dt = t - t0, d = D - push * dt;
    return { pos: V(...lensAt(M, beta, d), GY + up + rise * dt), look: V(M[0], GY + lookUp, M[1]), fov, roll: 0 };
  };
}

export function makeCams({ by, mounts, horses, paths = {} }) {
  const haldor = by.HALDOR, qc = by.QC, rc = by.RC;
  const QM = mounts.QC ? R.mountMeasure(horses.QC, qc) : { head: 3.1, chest: 2.5, eyes: 2.9 };
  const RM = mounts.RC ? R.mountMeasure(horses.RC, rc) : { head: 2.7, chest: 2.1, eyes: 2.5 };
  const qcPath = paths.QC, rcPath = paths.RC, qrwPath = paths.QRW, qrxPath = paths.QRX, ha1 = paths.HA1, rv = paths.RV;
  const cams = {};

  // ---------------------------------------------------------------- Act I
  cams.plan = (() => {
    const az = k => lerp(-52, -30, k), r = k => lerp(124, 116, k), h = k => lerp(58, 52, k);
    return (t, k) => {
      const a = az(t / 2.7) * D2R, rr = r(t / 2.7), hh = h(t / 2.7), drift = [3 * (t / 2.7), -4 * (t / 2.7)];
      const C = [-8 + drift[0], GY + hh, 20 + drift[1]];
      return { pos: V(C[0] + Math.sin(a) * rr, C[1], C[2] - Math.cos(a) * rr), look: V(-8 + drift[0] * .4, GY, 20 + drift[1] * .4), fov: 46, roll: lerp(-1.5, 1.5, k) * D2R };
    };
  })();
  cams.haldorFace = (() => {
    const base = t => frameFor(haldor, { size: 2.3, height: 'chest', side: 'frontRight', tilt: 6, fov: 30, x: .08, also: null });
    return pushIn((t, k) => { const c = base(t); return { pos: c.pos, look: c.look, fov: c.fov, roll: 6 * D2R }; }, { from: TIMES.haldor, rate: .08, arc: 0 });
  })();
  cams.order = bandCam(BAND.order, { t0: TIMES.order, push: .03 });
  cams.chief = bandCam(BAND.chief, { t0: TIMES.chief, push: .04 });
  cams.stepOff = movingBand(t => { const u = Math.min(1, Math.max(0, (t - TIMES.stepOff) / 1.0)); return [lerp(-27.9, -25.9, u), 30.4]; }, { beta: 140, D: 5.4, up: .35, fov: 40, t0: TIMES.stepOff, push: .5, rise: .25 });
  // ---------------------------------------------------------------- Act II
  cams.archersReady = movingBand(() => [-49.5, 26.3], { beta: 150, D: 6.0, up: .7, fov: 42, t0: TIMES.archersReady, push: .09 });
  cams.firstVolley = bandCam(BAND.volley, { t0: TIMES.firstVolley, push: .1, lookUp: 1.5 });
  cams.anvilMarch = (() => { const midAt = t => { const u = Math.min(1, Math.max(0, (t - TIMES.anvilMarch) / 1.4)); return [lerp(-16.2, -11.7, u), 30.4]; }; return movingBand(midAt, { beta: 106, D: 5.8, up: 1.15, fov: 38, t0: TIMES.anvilMarch, lookUp: 1.45 }); })();
  cams.volleySky = (t, k) => { const u = Math.min(1, Math.max(0, (t - TIMES.volleySky) / .7)); const look = lerp3([-17, GY + 12.5, 22], [2, GY + 7.5, 26], u); return { pos: V(-4, GY + 1.3, 47), look: V(look[0], look[1], look[2]), fov: 52, roll: lerp(-3, 0, u) * D2R }; };
  cams.volleyLands = bandCam(BAND.volleyLands, { t0: TIMES.volleyLands, push: .06, rise: .25, lookUp: 1.25 });
  cams.peek = pushIn((t, k) => { const c = frameFor(by.RF7, { size: 1.5, height: 'chest', side: 'frontLeft', fov: 30, also: [by.RF6] }); return { pos: c.pos, look: c.look, fov: c.fov, roll: 0 }; }, { from: TIMES.peek, rate: .06 });
  cams.champOut = travel(t => qcPath.at(t), { side: 1, dist: 2.4, height: .64 * QM.head, lookUp: .56 * QM.head, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: GY });
  cams.champsClose = (t, k) => {
    const a = rcPath.at(t), b = qcPath.at(t), f = FWD(a.yaw), r = RIGHT(a.yaw);
    const pos = V(a.x - f[0] * (4.5 * RM.head) + r[0] * (1.48 * RM.head), GY + 1.35 * RM.head - .13 * RM.head * k, a.z - f[1] * (4.5 * RM.head) + r[1] * (1.48 * RM.head));
    return { pos, look: V(b.x, GY + .55 * QM.head, b.z), fov: lerp(21, 17.5, k), roll: 0 };
  };
  cams.champFace = (t, k) => {
    const a = rcPath.at(t), f = FWD(a.yaw), l = [-f[0], -f[1]];
    const d = (2.52 - .5 * k) * RM.head;
    return { pos: V(a.x + f[0] * d + l[0] * .3 * RM.head, GY + .3 * RM.head, a.z + f[1] * d + l[1] * .3 * RM.head), look: V(a.x, GY + .6 * RM.head, a.z), fov: 36, roll: 0 };
  };
  cams.champPass = (t, k) => {
    const a = qcPath.at(t), r = qcPath.at(t + .01), f = FWD(r.yaw), right = RIGHT(r.yaw);
    const pos = V(a.x - f[0] * (1.35 * QM.head) - right[0] * (.85 * QM.head), GY + QM.shoulders, a.z - f[1] * (1.35 * QM.head) - right[1] * (.85 * QM.head));
    const b = rcPath.at(t);
    return { pos, look: V(b.x, GY + RM.chest, b.z), fov: 40, roll: 0 };
  };
  cams.champFall = (t, k) => { const p = rcPath.at(t + 1 / 30); return { pos: V(p.x + 2.1 * RM.head - .75 * RM.head * k, GY + 1.15, p.z + 1.4 * RM.head), look: V(p.x, GY + .8, p.z - .6), fov: 42, roll: 0 }; };
  cams.hammerCharge = (t, k) => {
    const a = paths.QR5.at(t), f = FWD(a.yaw), r = RIGHT(a.yaw);
    const pos = V(a.x + f[0] * (3.3 - .35 * k) * QM.head + r[0] * .22 * QM.head, GY + .23 * QM.head, a.z + f[1] * (3.3 - .35 * k) * QM.head + r[1] * .22 * QM.head);
    return { pos, look: V(a.x - f[0] * 2.4, GY + .48 * QM.head, a.z - f[1] * 2.4), fov: 46, roll: 0 };
  };
  cams.cavClose = (() => { const az = k => lerp(-30, -13, k), r = k => lerp(80, 74, k), h = k => lerp(31, 27, k); return (t, k) => {
    const u = Math.min(1, Math.max(0, (t - TIMES.cavClose) / 1.3)), a = az(u) * D2R, rr = r(u), hh = h(u), C = [2.7, GY + hh, 53.9 - 5 * u];
    return { pos: V(C[0] + Math.sin(a) * rr, C[1], C[2] - Math.cos(a) * rr), look: V(8.7, GY + 1.2, 67.9 - 5 * u), fov: 42, roll: lerp(-2, 1.5, u) * D2R }; }; })();
  cams.cavClash = (t, k) => {
    const C = [9, 68], beta = 202, d = 1.52 * QM.head + .3 * (t - TIMES.cavClash);
    return { pos: V(...lensAt(C, beta, d), GY + .28 * QM.head), look: V(C[0], GY + .45 * QM.head, C[1]), fov: 44, roll: 0 };
  };
  const Lb = R.strideLength('gallop', 1.42);
  cams.raiderBreak = (t, k) => {
    const a = ha1.at(t), f = FWD(a.yaw), r = RIGHT(a.yaw), d = (3.94 - .37 * k) * Lb;
    return { pos: V(a.x + f[0] * d + r[0] * .54 * Lb, GY + (1 / 3) * QM.head, a.z + f[1] * d + r[1] * .54 * Lb), look: V(a.x - f[0] * 1.04 * Lb, GY + .52 * QM.head, a.z - f[1] * 1.04 * Lb), fov: 44, roll: 0 };
  };
  cams.chaseDraw = travel(t => ha1.at(t), { side: -1, dist: .9, height: QM.eyes - .35, lookUp: QM.eyes - .3, fov: 36, ahead: 4.8, aim: 1, gain: 0, ground: GY });
  cams.chaseHit = travel(t => rv.at(t), { side: 1, dist: 1.23 * RM.head, height: QM.chest - .65, lookUp: RM.chest - .25, fov: 40, ahead: 1.48 * RM.head, aim: 1, ground: GY });
  cams.chaseDown = (t, k) => { const p = rv.at(TIMES.chaseHit + .2); return { pos: V(p.x + 4.6 + .55 * (t - TIMES.chaseDown), GY + 1.4, p.z + 2.2 + .16 * (t - TIMES.chaseDown)), look: V(p.x + .4, GY + .55, p.z + .8), fov: 42, roll: 0 }; };
  // ---------------------------------------------------------------- Act III
  cams.archersOrder = (() => { const B = BAND.archers2; return (t, k) => { const dt = t - TIMES.archersOrder; const M = [B.M[0] - .4 * dt, B.M[1] + .4 * dt * .5]; return { pos: V(...lensAt(M, B.beta, B.D), GY + B.up), look: V(M[0], GY + 1.3, M[1]), fov: B.fov, roll: 0 }; }; })();
  cams.volley2Lands = (t, k) => {
    const B = BAND.volley2, hit = 31.10, up = 1 - smooth(hit - .95, hit - .4, t);
    const M = [B.M[0], B.M[1]], base = lensAt(M, B.beta, B.D - .04 * (t - TIMES.volley2Lands));
    const hi = [M[0] - 4.5, GY + 8.4, M[1]], lo = [base[0], GY + 1.4, base[1]];
    const look = lerp3(hi, [M[0], GY + 1.25, M[1]], 1 - up), pos = lerp3([base[0], GY + 1.4, base[1]], [base[0] + .2, GY + 1.05, base[1]], 1 - up);
    return { pos: V(pos[0], pos[1] + up * 1.2, pos[2]), look: V(look[0], look[1], look[2]), fov: lerp(46, 40, 1 - up), roll: 0 };
  };
  cams.footCharge = (() => { const az = k => lerp(-9, 7, k), r = k => lerp(84, 78, k), h = k => lerp(30, 27, k); return (t, k) => {
    const u = Math.min(1, Math.max(0, (t - TIMES.footCharge) / 1.5)), a = az(u) * D2R, rr = r(u), hh = h(u), C = [-1, GY + hh, -2 - 5 * u];
    return { pos: V(C[0] + Math.sin(a) * rr, C[1], C[2] - Math.cos(a) * rr), look: V(-1, GY, -2 - 5 * u), fov: 40, roll: lerp(-2, 2, u) * D2R }; }; })();
  cams.footMeet = (t, k) => {
    const dt = t - TIMES.footMeet;
    return { pos: V(-4.5 + .45 * dt, GY + .6 + .5 * (dt / .8), 52.8), look: V(1.5, GY + 1.1, 45.4), fov: lerp(46, 40, Math.min(1, dt / .8)), roll: 0 };
  };
  // the fights: two-shots from the south, the sun behind the lens
  const duelCam = (pair, { up = 1.45, dist = 3.1, beta = 205, fov = 34, roll = 0 }) => (t, k) => {
    const M = pair.at, mid = [M[0], GY + 1.1, M[1]], pos = V(...lensAt([M[0], M[1]], beta, dist), GY + up);
    return { pos, look: V(...mid), fov, roll };
  };
  cams.circle = duelCam({ at: [-0.76, 46.9] }, { up: 1.3, dist: 3.4, beta: 210, fov: 40 });
  for (const [id, pair] of Object.entries({ f1a: { at: [-0.76, 46.9] }, f1b: { at: [-0.76, 46.9] }, f2a: { at: [10.06, 40.04] }, f2b: { at: [10.06, 40.04] }, f2c: { at: [10.06, 40.04] }, f2d: { at: [10.06, 40.04] }, f2e: { at: [10.06, 40.04] }, f3a: { at: [4.72, 42.46] }, f3b: { at: [4.72, 42.46] }, f3c: { at: [4.72, 42.46] } })) {
    const fov = id === 'f2c' ? 44 : id === 'f3c' ? 32 : 36, up = id === 'f2c' ? 3.1 : id === 'f2e' ? 1.2 : 1.5, dist = id === 'f2c' ? 4.2 : id === 'f1b' ? 2.8 : 3.1;
    cams[id] = duelCam(pair, { up, dist, beta: id === 'f2a' ? 188 : 205, fov });
  }
  // ---------------------------------------------------------------- Act IV
  cams.turner = bandCam(BAND.turner, { t0: TIMES.turner, push: .5 / 1.2, lookUp: 1.5 });
  cams.wheel = (t, k) => { const u = Math.min(1, Math.max(0, (t - TIMES.wheel) / 1.5)); const back = lerp(24, 12, u), up = lerp(18, 15, u), side = lerp(12, 8, u), ahead = lerp(16, 19, u); const M = [21, GY, 35]; return { pos: V(M[0] - back, GY + up, M[1] + side), look: V(M[0] + ahead, GY + 1.2, M[1] - 8), fov: 46, roll: lerp(-6, 2, u) * D2R }; };
  cams.saddleCut = (t, k) => { const p = qrwPath.at(t), f = FWD(p.yaw), r = RIGHT(p.yaw); const a = by.TURNER.getWorldPosition(new T.Vector3()); const pos = V(a.x - f[0] * (6.6 - .45 * (t - TIMES.saddleCut)) - r[0] * 1.4, GY + 1.75, a.z - f[1] * (6.6 - .45 * (t - TIMES.saddleCut)) - r[1] * 1.4); return { pos, look: V(a.x, GY + 1.35, a.z), fov: 40, roll: 0 }; };
  cams.bowl = (t, k) => { const a = by.BW.getWorldPosition(new T.Vector3()); const pos = V(a.x + 4.6 - .4 * (t - TIMES.bowl), GY + 1.0, a.z + 3.4); return { pos, look: V(a.x, GY + 1.15, a.z - .6), fov: 44, roll: 0 }; };
  cams.pullUp = (t, k) => { const p = paths.QR3P.at(t), f = FWD(p.yaw), r = RIGHT(p.yaw); const H = QM.head; return { pos: V(p.x - r[0] * (1.95 * H) + f[0] * .2, GY + .5 * H, p.z - r[1] * (1.95 * H) + f[1] * .2), look: V(p.x, GY + .74 * H, p.z), fov: 40, roll: 0 }; };
  cams.rout = (t, k) => { const u = Math.min(1, Math.max(0, (t - TIMES.rout) / 3.2)); const back = lerp(-34, -14, u), up = lerp(21, 17, u), side = lerp(-8, -3, u), ahead = lerp(-6, -10, u); const M = [12, GY, 58]; return { pos: V(M[0] - back, GY + up, M[1] + side), look: V(M[0] + ahead, GY + 1.1, M[1] + 12), fov: 46, roll: lerp(4, -3, u) * D2R }; };
  cams.lastOfRout = (() => {
    const a = travel(t => paths.RF10.at(t), { side: 1, dist: .5, height: .55, ground: GY, lookUp: 1.3, ahead: 5.4, gain: -.8, aim: 1, fov: 40, tilt: -6 });
    return whipIn(a, { at: TIMES.lastOfRout, frames: 11, hold: 2, from: () => { const c = frameFor(by.RF10, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }); return { pos: c.pos, look: c.look, fov: c.fov }; } });
  })();
  cams.haldorEnd = pushIn((t, k) => { const c = frameFor(haldor, { size: .7, height: 'chest', side: 40, tilt: 9, fov: 40, also: [by.QF1, by.QF2, by.QF3, by.QF4] }); return { pos: c.pos, look: c.look, fov: c.fov, roll: 9 * D2R }; }, { from: TIMES.haldorEnd, rate: .08, arc: 2 });
  return cams;

  function smooth(a, b, x) { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }
}

export { smearOf, whipSmear };
