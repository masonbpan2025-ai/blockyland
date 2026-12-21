import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as S from '../../../../cineSwordFight.js';
import * as M from '../../../../cineMelee.js';
import { route } from '../../../../cineGait.js';
import { impactCam } from '../../../../cineCamera.js';

// Clip 8's fights, on the pattern of episode 3's bors.js (FIGHT II: one against three, fightScenesMoves.js Act II, its frames and cameras as they are): Xavier (the sword and Jin's board) alone against three of Livia's
// hooded men, M.gauntlet on the test's own clock (216 frames from T2): the first from the front (his cut on the board, Xavier's cut ends him), the second from his left (a cut stepped back from, Xavier's rising cut), the third from behind
// (a cut caught on the blade, Xavier's overhead cut). Every blow is a swing, each ends its man where he stands (`throw` .35 m): nobody is thrown by a blade. The three come over the wall: A.landing from the wall walk (3 m), then
// the run in. Then the fourth, out of the dark at Caspian: one cut at his head, stepped out of (take 'void'); the contact is the engine's, measured on the frame.
const PI = Math.PI, F = 1 / 30, v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yawToward = (dx, dz) => Math.atan2(-dx, -dz);
export const LEN2 = 216 * F;
const DOWN = { dist: .35, apex: .1, slide: .1, air: 6 };   // (he goes down where he stands)

export function createFights({ xavier, assassins: [a0, a1, a2, a4], caspian, GY, act, HA, T2, T4, CAS, FROM4, FROM, AWAY, T_END, T4_END }) {
  const play = (fig, p, t, extra) => { const r = A.resolve(fig, { y: GY }, p); act(fig, r, t, { y: GY, ...(extra ? { ...r.q, ...extra } : r.q) }); return r; };
  const lefty = fig => fig.props.weapon.parent === fig.handL;
  const runKeys = (fig, w) => { const k = A.runStyle(w, { carry: 'weapon' }); return lefty(fig) ? A.mirrorPose(k) : k; };
  const bare = ({ x, z, yaw, y, ...q }) => q;
  const K = { x: S.swordKit(xavier, { hand: 'R', shield: true }), a0: S.swordKit(a0, { hand: 'R' }), a1: S.swordKit(a1, { hand: 'R' }), a2: S.swordKit(a2, { hand: 'R' }), a4: S.swordKit(a4, { hand: 'R' }), c: S.swordKit(caspian, { hand: 'R' }) };
  const f2 = n => T2 + n * F;
  // ---- the arrivals: where each man lands at the wall's foot (the garden side of the wall, z -24.6), and the run to the hero (gauntlet: its run starts at arrive - (d - 2.3) / 4.2)
  const ARR = [0, 78, 138], SPEED = 4.2, GUARD = 2.3;
  const three = M.gauntlet(xavier, [a0, a1, a2], { name: 'II', kits: { hero: K.x, foes: [K.a0, K.a1, K.a2] }, t0: T2, to: T_END, at: HA, play, route, runKeys, ground: GY, drift: 14,
    enter: { a: bare(K.x.guard) },
    entries: [
      { foe: 0, from: FROM[0], arrive: ARR[0], script: [{ f: 22, by: 'foe', blow: 'cut', on: 'board', take: 'brace', push: .25, name: 'II.1b: the first cuts on the board' }, { f: 64, by: 'hero', blow: 'cut', frames: { wind: 7 }, take: 'down', throw: DOWN, stop: 2 * F, name: 'II.1b: the cut that ends the first' }] },
      { foe: 1, from: FROM[1], arrive: ARR[1], script: [{ f: 16, by: 'foe', blow: 'cut', take: 'void', name: 'II.1b: the second\u2019s cut, stepped back from' }, { f: 46, by: 'hero', blow: 'rise', take: 'down', throw: DOWN, name: 'II.1b: the rising cut that ends the second' }] },
      { foe: 2, from: FROM[2], arrive: ARR[2], script: [{ f: 16, by: 'foe', blow: 'cut', take: 'parry', hold: 12, name: 'II.1b: the third\u2019s cut, caught on the blade' }, { f: 52, by: 'hero', blow: 'overhead', take: 'down', throw: DOWN, hold: 10, name: 'II.1b: the overhead cut that ends the third' }] },
    ] });
  // ---- over the wall: A.landing from the wall walk (a man crouched on it, the drop of 3 m, the rise into his guard), each landing in time to begin his run
  const crouch = A.POSES.crouchReady, landings = [a0, a1, a2].map((fig, i) => {
    const kit = [K.a0, K.a1, K.a2][i], to = FROM[i], tRun_ = three.loose[i].start, yaw1 = yawToward(HA.x - to[0], HA.z - to[1]);
    const mk = at => A.landing(fig, { at, to, ground: GY, heading: PI, speed: 2.0, height: 3, yaw0: PI, yaw1, crouch: A.POSES.crouchLand, low: A.POSES.slideLow, into: kit.guard, hand: null, slide: 8, rise: 8 });
    const dur = mk(0).end, at = tRun_ - dur - .04, fn = mk(at), p0 = fn.place(at - .54);
    return { fig, fn, at, start: at - .54, end: fn.end, p0, yaw1, to };
  });
  const loose = [...three.loose];
  // ---- the fourth: out of the dark at Caspian (FROM4), a cut at his head, stepped out of; then he runs off into the dark (west)
  const BITE4 = .095;   // (the engine stands him so that the blade is this far inside his head's box: his lean (clip08.js leanBack) takes it out to a hand's breadth)
  const D4 = 1.2;   // (the fourth stands this far from Caspian: the blade of his cut passes a hand's breadth from the face)
  const dir4 = (() => { const dx = FROM4[0] - CAS.x, dz = FROM4[1] - CAS.z, d = Math.hypot(dx, dz); return [dx / d, dz / d, d]; })(), mark4 = { x: CAS.x + dir4[0] * D4, z: CAS.z + dir4[1] * D4 };
  const AFRAID = A.addPose(A.POSES.restStand, { lean: -.06, hips: [0, -.04, .05], headPitch: .08, footL: [-.16, .05, 0], footR: [.16, -.05, 0] });
  const run4 = Math.max(.3, (dir4[2] - D4) / SPEED), tA4 = T4, walk4 = route([[tA4 - run4 - .01, FROM4[0], FROM4[1]], [tA4, mark4.x, mark4.z]], { leg: a4, accel: .2 });
  const pair4 = M.createPair(a4, caspian, { name: 'the fourth', kits: [K.a4, K.c], t0: tA4, to: T4_END, start: { a: mark4, b: { x: CAS.x, z: CAS.z } }, ground: GY, play, seed: 9, drift: 0, rests: { b: AFRAID }, enter: { b: AFRAID },
    script: [{ f: 34, by: 'a', blow: 'cut', aim: [-.3, .4, 1], bite: BITE4, take: 'void', name: 'II.1b: the fourth\u2019s cut at Caspian\u2019s head' }] });
  const L4 = M.leave(pair4, 'a');
  const away = AWAY, tFlee = L4.t, walkF = route([[tFlee, L4.x, L4.z, { yaw: L4.yaw }], [tFlee + 2.6, away[0], away[1]]], { leg: a4, accel: .5 });
  const looseB = [{ fig: a4, from: -Infinity, to: tA4, walk: t => walk4(Math.max(t, tA4 - run4 - .01)), keys: w => runKeys(a4, w), arrive: tA4, start: tA4 - run4 }, { fig: a4, from: tFlee, to: Infinity, walk: walkF, keys: w => runKeys(a4, w), arrive: tFlee + 2.6, start: tFlee }];
  const melee = M.createMelee({ cuts: [T2, T4], pairs: [...three.pairs], loose, gait: (fig, w, t, keys) => act(fig, { ...w, y: GY }, t, { ...keys, y: GY }) });
  const melee4 = M.createMelee({ cuts: [T4], pairs: [pair4], loose: looseB, gait: (fig, w, t, keys) => act(fig, { ...w, y: GY }, t, { ...keys, y: GY }) });
  // ---- the shots' lenses: the test's own (bors.js), on the lens's south side (z+): pairs seen from the garden
  const KEEP = [0, 1];
  const pairCam = (pr, { az = 0, d = 5.6, h = .7, up = 1.2, fov = 40, roll = 0, bias = 0, turn = 0, t0: tt0 = 0, dolly = 0 } = {}) => t => {
    const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]];
    const k = (az + turn * (t - tt0)) * PI / 180, dir = [n[0] * Math.cos(k) - L[0] * Math.sin(k), n[1] * Math.cos(k) - L[1] * Math.sin(k)], D = d + dolly * (t - tt0), m = [w.mid[0] + bias * L[0], w.mid[1] + bias * L[1]];
    return { pos: v(m[0] + dir[0] * D, GY + h, m[1] + dir[1] * D), look: v(m[0], GY + up, m[1]), fov, roll };
  };
  const focusOn = pr => t => { const w = pr.where(t); return v(w.mid[0], GY + 1.4, w.mid[1]); };
  const keepOf = pr => t => { const w = pr.where(t), L = w.line; let n = [-L[1], L[0]]; if (n[0] * KEEP[0] + n[1] * KEEP[1] < 0) n = [-n[0], -n[1]]; return [w.mid[0] + n[0] * 8, w.mid[1] + n[1] * 8]; };
  const poseAll = t => { direct(t); for (const f of [xavier, a0, a1, a2, a4, caspian]) f.updateMatrixWorld(true); };
  const onStruck = (pr, struck, attacker, times, o = {}) => impactCam(M.struckShot({ pose: poseAll, struck, attacker, where: t => melee.where(struck, t), times, keep: keepOf(pr)(times[0]), ...o }), melee.impacts);
  const sharp = (cam, pr, fstop = 6.3) => M.sharpOn(cam, focusOn(pr), fstop);
  const [g1, g2, g3] = three.pairs;
  const cams = {
    comeOn: sharp(pairCam(g1, { az: -30, d: 4.8, h: .6, up: 1.25, fov: 40, roll: .04, t0: T2, dolly: -.3 }), g1),
    cut1: impactCam(sharp(pairCam(g1, { az: -34, d: 3.6, h: 1.1, up: 1.3, fov: 36, t0: f2(51), dolly: -.15 }), g1, 6.3), melee.impacts),
    second: sharp(pairCam(g2, { az: -18, d: 6.6, h: .5, up: 1.2, fov: 40, roll: -.03, t0: f2(80), turn: -6, dolly: -.6 }), g2, 8),
    rise2: onStruck(g2, a1, xavier, [f2(120), f2(130)], { from: f2(114) }),
    rise2b: sharp(pairCam(g2, { az: 28, d: 3.8, h: .8, up: 1.25, fov: 36, t0: f2(114), dolly: -.2 }), g2, 6.3),
    third: sharp(pairCam(g3, { az: -34, d: 5.2, h: .55, up: 1.25, fov: 40, roll: .03, t0: f2(138), turn: 5, dolly: -.3 }), g3, 8),
    over3: impactCam(sharp(pairCam(g3, { az: -38, d: 3.6, h: 1.1, up: 1.3, fov: 36, t0: f2(182), dolly: -.15 }), g3, 6.3), melee.impacts),
    fourth: sharp(pairCam(pair4, { az: 15, d: 4.6, h: 1.15, up: 1.3, fov: 38, t0: T4, dolly: -.1 }), pair4, 6.3),
  };
  const subjects = { comeOn: [xavier, a0], cut1: [a0, xavier], second: [xavier, a1], rise2: [a1, xavier], third: [xavier, a2], over3: [a2, xavier], fourth: [a4, caspian] };
  // ---- every frame: a man is posed here until his run begins (crouched on the walk, the drop, his guard at the foot); the engine has him from then on
  function foeOnWall(l, i, t) {
    const { fig, fn, p0 } = l; fig.visible = true;
    if (t < l.start) { const r = A.resolve(fig, { x: p0.x, z: p0.z, yaw: PI, y: p0.y }, crouch); act(fig, r, t, { ...r.q, y: p0.y }); return; }
    if (t < l.end + 1e-3) { const q = fn(t), r = A.resolve(fig, {}, q); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: q.y ?? r.y, airborne: q.airborne }, t, { ...r.q, y: q.y ?? r.y }); return; }
    const r = A.resolve(fig, { x: l.to[0], z: l.to[1], yaw: l.yaw1, y: GY }, [K.a0, K.a1, K.a2][i].guard); act(fig, r, t, { ...r.q, y: GY });
  }
  function direct(t) {
    const drawn = []; landings.forEach((l, i) => { if (t < three.loose[i].start) foeOnWall(l, i, t); else drawn.push(l.fig); });
    melee.draw(t, { only: [...(t >= T2 ? [xavier] : []), ...drawn] });
  }
  const direct4 = t => { const only = [...(t >= tA4 - run4 - .02 ? [a4] : []), ...(t >= tA4 ? [caspian] : [])]; if (only.length) melee4.draw(t, { only }); };
  return { direct, direct4, poseAll, melee, melee4, pair4, three, K, cams, subjects, landings, AFRAID, FROM, f2, play, runKeys, bare, mark4, tA4, run4, L4, events: () => [...melee.events, ...melee4.events] };
}
