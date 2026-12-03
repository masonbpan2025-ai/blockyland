// Shared helpers of the Opus build of The Hammer and Anvil (ANNOTATED_STORY.md section 2.6's recipes as code): bearings,
// the band of five and its lens, the lens of the few, a standing actor on A.act, a runner on cineGait + runStyle, a mount
// on a route sampled from the battle's record, and the horse test's blow from the saddle (horseRidingMoves.js's cutPoses,
// cutAt and solveBlow, which that closed test keeps to itself: copied here as the plan says, "from the model, by the
// model's own calls").
import * as T from 'three';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as SF from '../cineSwordFight.js';
import * as CS from '../cineCrowdShots.js';
import { route } from '../cineGait.js';

export const PI = Math.PI, D2R = PI / 180, FPS = 30, F = 1 / FPS;
export const v = (x, y, z) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
/** A figure's yaw for a bearing b (degrees clockwise from north: 0 north (-z), 90 east (+x)): AB.yawOf(sin b, -cos b). */
export const yawOfBearing = b => Math.atan2(-Math.sin(b * D2R), Math.cos(b * D2R));
/** The lens of band M (x, z) at bearing beta, D metres off (section 2.6). */
export const lensAt = (M, beta, D) => [M[0] + D * Math.sin(beta * D2R), M[1] - D * Math.cos(beta * D2R)];
/** A mark on the band: s metres along it (+ is screen right), d metres off it (+ is away from the lens). */
export const markOf = (M, beta) => (s, d = 0) => [M[0] - s * Math.cos(beta * D2R) - d * Math.sin(beta * D2R), M[1] - s * Math.sin(beta * D2R) + d * Math.cos(beta * D2R)];
/** The head of a figure (a point 0.32 above its head pivot), as posed now. */
export const headOf = (fig, up = .32) => { fig.updateMatrixWorld(true); return fig.head.localToWorld(v(0, up, 0)); };
/** The lens of the few (section 2.6): every one of them sharp, the men `behind` them soft. */
export const few = (c, figs, behind = 8) => CS.fewSharp(c, figs.filter(f => f && f.visible !== false).map(f => headOf(f)), { behind, soft: .9, share: .18, min: .22 });
/** A camera value. */
export const cam = (pos, look, fov = 40, roll = 0) => ({ pos: v(...pos), look: v(...look), fov, roll: roll * D2R });

/**
 * An actor who stands on a mark and acts beats (cineActing.act over an idle of his own), posed through the director.
 * mark: [x, z]; yaw (rad); base: a pose; beats: act()'s beats; extra(s) -> keys laid over (a look, a lean).
 */
export function stander(ctx, fig, { mark, yaw, base, seed = 1, kinds = ['shiftFoot', 'glance'], carry = 'R', beats = [], extra = null, arms = 1 }) {
  const P = A.posesFor(fig), b = typeof base === 'string' ? P[base] : base ?? P.heroStand;
  const fn = A.act(fig, { base: A.idle(seed, { base: b, kinds, carry, arms, period: 1.2 + .15 * (seed % 5) }), beats: beats.map(x => ({ show: false, ...x })) });
  const at = (s, t = s, more = null) => { const p = fn(s), add = { ...(extra ? extra(s) : {}), ...(more ?? {}) }; const r = A.resolve(fig, { x: mark[0], z: mark[1], yaw, y: ctx.GY }, Object.keys(add).length ? A.addPose(p, add) : p); ctx.pose(fig, r, t, r.q); return r; };
  at.P = P; at.fn = fn; return at;
}
/** A runner on a cineGait route (keys [[t, x, z], ...]) with cineActing.runStyle; who: one of groupRun's. */
export function runner(ctx, fig, keys, { carry = 'shield', who = {}, weight = 1, extra = null, keepIn = true } = {}) {
  const go = route(keys, { leg: fig }), P = A.posesFor(fig);
  const at = (s, t = s, more = null) => { const w = go(s), rs = A.runStyle(w, { carry, who, weight }); let q = { ...rs, ...(keepIn ? { keepIn: true } : {}) };
    if (carry === 'shield') { const B = P.shieldBrace; q = { ...q, armL: B.armL, elbowL: B.elbowL, wristL: B.wristL, twist: (q.twist ?? 0) - Math.sin(w.phase ?? 0) * (w.stride ?? 0) * (.18 + .12 * clamp(w.run ?? 0)) }; }
    const add = { ...(extra ? extra(s, w) : {}), ...(more ?? {}) }; for (const [k, val] of Object.entries(add)) q[k] = typeof val === 'number' && typeof q[k] === 'number' && /^(lean|twist|tilt|spine|headPitch|headYaw|headRoll)$/.test(k) ? q[k] + val : val;
    ctx.pose(fig, w, t, q); return w; };
  at.route = go; return at;
}
/** A ridePath from a battle man's horse track, sampled every `step` s from t0 to t1 (createRiders().assign: section 2.5). */
export function trackPath(B, id, t0, t1, { horse, groundAt, step = .2, dx = 0, dz = 0, phase = 0, skids = [], rears = [] } = {}) {
  const keys = []; for (let t = t0; t <= t1 + 1e-6; t += step) { const h = B.horseOf(id, t); keys.push([+t.toFixed(3), h.x + dx, h.z + dz]); }
  return R.ridePath(keys, { groundAt, horse, phase, skids, rears });
}
/** A straight ridePath through point C at time tc, heading bearing b at speed vv, from tc - before to tc + after. */
export function straightPath(C, tc, b, vv, { before = 1.4, after = 1.6, horse, groundAt, phase = 0, lane = 0 } = {}) {
  const f = [Math.sin(b * D2R), -Math.cos(b * D2R)], r = [-f[1], f[0]], c = [C[0] + r[0] * lane, C[1] + r[1] * lane];
  return R.ridePath([[tc - before, c[0] - f[0] * vv * before, c[1] - f[1] * vv * before], [tc + after, c[0] + f[0] * vv * after, c[1] + f[1] * vv * after]], { groundAt, horse, phase });
}

// ---- blows from the saddle (horseRidingMoves.js, the horse-riding test's own: copied, not changed)
const reachK = (fig, base, o) => ({ ...base, ...A.reach(fig, base, { side: 'R', ...o }) });
export const cutPoses = (fig, hit, { lean = .14, twist = .28, tilt = -.1 } = {}, thru = null) => (fig.props.weapon ? {
  carry: reachK(fig, { lean: 0 }, { toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] }),
  wind: reachK(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
  hit: reachK(fig, { lean, twist, tilt }, { toward: hit, extend: 1, blade: 'arm' }),
  thru: reachK(fig, { lean: lean + .03, twist: twist + .25, tilt: tilt * .6 }, { toward: thru ?? [hit[0] * .55, hit[1] - .28, -.7], extend: .96, blade: 'arm' }),
} : null);
/** The arm through a blow that lands at tc: carried, wound up over the shoulder in 9 frames, down in 3, through behind in 5, and back to the carry. */
export const cutAt = (fig, C, tc) => s => { if (!C) return {}; const f = (s - tc) * FPS, mix = (a, b, k) => A.blendPose(a, b, k, fig, true);
  return f < -13 ? C.carry : f < -4 ? mix(C.carry, C.wind, ease((f + 13) / 9)) : f < -3 ? C.wind : f <= 0 ? mix(C.wind, C.hit, ((f + 3) / 3) ** 1.4) : f < 5 ? mix(C.hit, C.thru, 1 - (1 - f / 5) ** 2) : f < 26 ? mix(C.thru, C.carry, ease((f - 9) / 16)) : C.carry; };
/** A board held across to the sword side: what a rider takes a cut on. */
export const BRACE = { armL: [1.15, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 };
export const guardAt = (tc, from = 14) => s => { const k = smooth(tc - from * F, tc - (from - 7) * F, s); return Object.fromEntries(Object.entries(BRACE).map(([key, val]) => [key, Array.isArray(val) ? val.map(x => x * k) : val * k])); };
const lane = (a, b) => R.passLane(a.horse, b.horse, { riderA: a.rider, riderB: b.rider });
/**
 * Where a blow from one saddle lands on a rider who comes the other way (horseRidingMoves.js solveBlow, as it is): the
 * attacker's arm straight out to his sword side, the blade on the arm's line, so it lies ACROSS the board (or the chest);
 * on the frame of the blow the other's line is moved along and across their way until the blade is 0-3 cm past the
 * board's face (3-7 cm in a body), two thirds of the way along it. def.mk(dz, dx) makes the other's route moved.
 */
export function solveBlow({ atk, def, on = 'board', near, setNow = () => {} }) {
  const want = on === 'board' ? .015 : .05, ok = on === 'board' ? [0, .03] : [.03, .07], aF = atk.m.rider, dF = def.m.rider, tc = Math.round(near * FPS) / FPS;
  let out = [.985, .03, .17], dz = 0, dx = 0, res = null, held = false; setNow(tc);
  const least = lane(atk.m, def.m), A00 = atk.p.sample(tc), D00 = def.mk(0, 0).sample(tc), RX = Math.cos(A00.yaw), RZ = -Math.sin(A00.yaw), lane0 = (D00.x - A00.x) * RX + (D00.z - A00.z) * RZ;
  const body = { lean: .08, twist: .12, tilt: -.04 }, guardKeys = on === 'board' ? BRACE : {}, make = () => cutPoses(aF, out, body, on === 'board' ? [.5, .55, -.66] : null);
  let poses = make();
  for (let n = 0; n < 16; n++) {
    const dp = def.mk(dz, dx);
    def.m.ride(dp.at(tc), { path: dp, ...def.o(tc), extra: guardKeys }); dF.updateMatrixWorld(true);
    atk.m.ride(atk.p.at(tc), { path: atk.p, ...atk.o, extra: poses.hit }); aF.updateMatrixWorld(true);
    const A0 = atk.p.sample(tc), fx = -Math.sin(A0.yaw), fz = -Math.cos(A0.yaw), rx = Math.cos(A0.yaw), rz = -Math.sin(A0.yaw);
    const len = aF.props.tip.position.y, mid = aF.props.weapon.localToWorld(v(0, len * .66, 0));
    const target = on === 'board' ? dF.props.shield.localToWorld(v(0, -(dF.props.shield.userData.face ?? .185), 0)) : dF.chest.localToWorld(v(0, .28, -(dF.spec?.torso?.size?.[2] ?? .3) / 2));
    const c = SF.contact(aF, dF, on === 'board' ? { on: 'board' } : { hands: false, parts: ['chest'] });
    const side = (target.x - mid.x) * rx + (target.z - mid.z) * rz, fore = (target.x - mid.x) * fx + (target.z - mid.z) * fz, high = target.y - mid.y;
    res = { tc, defPath: dp, poses, depth: c.depth, over: c.over ?? true, point: (c.point ?? mid).clone(), u: c.u, moved: [dz, dx], high };
    if (Math.abs(side) < (held ? .14 : .05) && Math.abs(high) < .06 && c.depth >= ok[0] && c.depth <= ok[1] && (c.over ?? true)) break;
    if (Math.abs(high) >= .06 && n < 9) { out = [out[0], out[1] + high / 1.5, out[2]]; poses = make(); continue; }
    const along = (c.over ?? true) && Number.isFinite(c.depth) && c.depth > -.3 ? c.depth - want : -(fore + want);
    dz += -side * rz + along * fz; dx += -side * rx + along * fx;
    const lat = lane0 + dz * RZ + dx * RX; if (lat < least) { const deficit = least - lat; dz += deficit * RZ; dx += deficit * RX; held = true; if (body.tilt > -.7) { body.tilt = Math.max(-.7, body.tilt - deficit * .9); body.lean = Math.min(.3, body.lean + deficit * .2); poses = make(); } }
  }
  { const a = atk.p.sample(tc), d = res.defPath.sample(tc); res.lane = +Math.abs((d.x - a.x) * Math.cos(a.yaw) - (d.z - a.z) * Math.sin(a.yaw)).toFixed(3); res.least = +lane(atk.m, def.m).toFixed(3); }
  return res;
}
/** A path moved dz, dx in the world (a copy of its keys): what solveBlow's def.mk makes. */
export const shifted = (keys, o) => (dz = 0, dx = 0) => R.ridePath(keys.map(([t, x, z, q]) => (q ? [t, x + dx, z + dz, q] : [t, x + dx, z + dz])), o);
/** The keys of a battle man's horse track (for shifted()). */
export const trackKeys = (B, id, t0, t1, step = .2) => { const keys = []; for (let t = t0; t <= t1 + 1e-6; t += step) { const h = B.horseOf(id, t); keys.push([+t.toFixed(3), h.x, h.z]); } return keys; };
/** Straight keys through C at tc (for shifted()). */
export const straightKeys = (C, tc, b, vv, { before = 1.4, after = 1.6, lane: ln = 0 } = {}) => { const f = [Math.sin(b * D2R), -Math.cos(b * D2R)], r = [-f[1], f[0]], c = [C[0] + r[0] * ln, C[1] + r[1] * ln]; return [[tc - before, c[0] - f[0] * vv * before, c[1] - f[1] * vv * before], [tc + after, c[0] + f[0] * vv * after, c[1] + f[1] * vv * after]]; };

/** What a struck man let go of: from t0 a twin of the prop falls from where his fist was and lies flat (horseRidingMoves.js dropProp, compact). */
export function dropProp(root, prop, poseAt, t0, vel, GY) {
  if (!prop) return null;
  const lying = prop.clone(); lying.name = 'dropped ' + (prop.name || 'prop'); lying.visible = false; root.add(lying);
  let p0 = null, q0, sc, flat, yRest, tb;
  let busy = false; const prep = () => { busy = true; poseAt(t0); busy = false; prop.updateWorldMatrix(true, true); p0 = prop.getWorldPosition(v()); q0 = prop.getWorldQuaternion(new T.Quaternion()); sc = prop.getWorldScale(v());
    const long = v(0, 1, 0).applyQuaternion(q0); long.y = 0; const dir = long.lengthSq() > .01 ? long.normalize() : v(vel[0], 0, vel[1]).normalize(); const up = v(0, 1, 0);
    flat = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(dir.clone().cross(up), dir, up)); yRest = GY + .03; tb = Math.sqrt(2 * Math.max(.02, p0.y - yRest) / 9.8); };
  const fn = t => { if (busy) return; if (t < t0) { lying.visible = false; prop.visible = true; return; } if (!p0) prep(); prop.visible = false; lying.visible = true; const u = t - t0, ua = Math.min(u, tb);
    lying.position.set(p0.x + vel[0] * ua, Math.max(yRest, p0.y - 4.9 * ua * ua), p0.z + vel[1] * ua); lying.quaternion.slerpQuaternions(q0, flat, ease(clamp(u / tb))); lying.scale.copy(sc); };
  fn.ready = () => { if (!p0) prep(); }; fn.hide = () => { if (busy) return; lying.visible = false; prop.visible = true; }; fn.lying = lying;
  return fn;
}
