import * as T from 'three';
import * as A from '../../../../cineActing.js';
import { route } from '../../../../cineGait.js';
import { pushIn } from '../../../../cineShots.js';
import { brazier } from '../../../../brokenSetsGemini4.js';

// (rule 15, 2026-12-15, the captions-dialogue audit, AUDIT.md B clip 9 row ha-pickle2 p1) Under Haldor's "We've caught the archer": how he was caught (II.1: Luvale sends him in chains), seen.
// Inside Goldport's front gate (sets.js: the west wall x -168..-166, its passage z 29-35), two of Luvale's shield men march the chained Galen in through the gate, close behind him, their shields
// carried as cast.html has them and no sword (rule 0b; no arm move of theirs: they walk him in), and two of Qi's guards, waiting either side of his way and facing it, take his arms as he comes
// between them: BODY_ACTING S11's grab (bodyActingMoves.js:376, its beat :489-499 as clip 4 copied it, clip04.js:74-86): the hand out at full stretch to the other man's upper arm, wind-up 2
// frames, out in 4, held 4, settle 8, and from the arrival the fist held there by IK (`reach` with the test's 2-frame ramp). Galen's hands stay chained before him (clip 9's own carry).
// Lit by two braziers inside the gate, ahead of him and out of the frame (the hall's own, the same light: INVENTIONS I9-r15). The lens: before him, 4.4 m off and over the guards' heads (2.6 m),
// so he walks in between the two guards with the shield men behind him, and each guard's hand crosses the gap to his arm.
// (First build: the guards stood before him facing the gate and the lens was side-on from the south: the near guard covered his face, and the gate was moonlight only, too dark to read.
//  Second: straight before him, the braziers by the gate: the four stood in one dark knot between two blown-out walls. Third: three-quarters from the south: the near guard stood in the line to him for his whole walk.
//  Now the guards 1.1 m either side of his mark, the lens before him and high; no glance in the guards' idles.)
const GY = 4;   // Goldport's paving (sets.js; clip 4's F)
export const ARREST = { galen: [[-164.6, 32.0], [-161.4, 32.0]], shield: [[[-165.9, 31.3], [-162.7, 31.3]], [[-165.9, 32.7], [-162.7, 32.7]]], guard: [[-161.25, 30.6], [-161.25, 33.4]], braziers: [[-158.6, 29.6], [-161.0, 36.4]] };

/** ctx: { scene, at, act, W2, P, galen, guards, shields, S0, len, REST, upper, pGa (Galen's chained carry), FPS } */
export function makeArrest({ scene, at, act, W2, P, galen, guards, shields, S0, len, REST, upper, pGa, FPS }) {
  const V = (x, y, z) => new T.Vector3(x, y, z), EAST = -Math.PI / 2;
  const xz = (x, z) => { const w = W2(x, z); return [w.x, w.z]; };
  for (const [x, z] of ARREST.braziers) { brazier(scene, at(x, GY, z), .8); const l = new T.PointLight(0xffa860, 5, 16, 1.8); l.position.set(...at(x, GY + 1.9, z)); scene.add(l); }
  const T_IN = S0 + .85, T_GRAB = S0 + .9;   // he is at his mark between them; the guards' hands arrive on his arms
  const rG = route([[S0 - .35, ...xz(...ARREST.galen[0]), { yaw: EAST }], [T_IN, ...xz(...ARREST.galen[1])], [T_IN + .6, ...xz(...ARREST.galen[1]), { yaw: EAST }]], { leg: galen });
  const rS = ARREST.shield.map(([a, b], i) => route([[S0 - .35, ...xz(...a), { yaw: EAST }], [T_IN + .05, ...xz(...b)], [T_IN + .6, ...xz(...b), { yaw: EAST }]], { leg: shields[i] }));
  // the guards face his way across it: guard0 (north, smaller z) faces south, guard1 faces north
  const GD = ARREST.guard.map(p => { const [x, z] = xz(...p); return { x, z }; });
  const mid = { x: (GD[0].x + GD[1].x) / 2, z: (GD[0].z + GD[1].z) / 2 };
  GD.forEach(g => { g.yaw = Math.atan2(-(mid.x - g.x), -(mid.z - g.z)); });
  // BODY S11's grab: each takes the arm before him with the hand on the gate's side of it (guard0 his right, guard1 his left), out at full stretch, a little down
  const SIDE = ['R', 'L'], OF = ['L', 'R'];
  const R0 = { ...REST, lean: 0 };   // (upright: at .1-.2 their heads came in against his, side by side at his cheek)
  const grabs = guards.map((g, i) => {
    const s = SIDE[i], mir = s === 'L' ? 1 : -1, withReach = (body, o) => ({ ...body, ...A.reach(g, body, { side: s, blade: null, ...o }) });
    const WIND = withReach({ ...R0, twist: .1 * mir }, { toward: [-.25 * mir, -.4, .8], extend: .58 }), HIT = withReach({ ...R0, lean: .05, twist: -.15 * mir, headPitch: (REST.headPitch ?? 0) - .04 }, { toward: [-.15 * mir, -.3, .95], extend: .9 });
    const idle = A.idle(71 + i, { base: R0, energy: .03, kinds: ['adjust'] });
    return A.act(g, { base: t => upper(idle(t)), beats: [{ name: 'the grab', at: T_GRAB, wind: WIND, hit: HIT, anticipation: 2, top: 0, strike: 4, hold: 4, settle: 8, over: 0, sink: 0, reach: s, then: t => upper(idle(t)) }] });
  });
  const gripOn = t => T.MathUtils.smoothstep(t, T_GRAB - 1 / FPS, T_GRAB + 1 / FPS);   // (bodyActingMoves.js 499)
  const armPoint = (i, g) => { galen.updateMatrixWorld(true); const o = OF[i], a = galen['arm' + o].getWorldPosition(V(0, 0, 0)), f = galen['fore' + o].getWorldPosition(V(0, 0, 0)), b = g['arm' + SIDE[i]].getWorldPosition(V(0, 0, 0)); const p = a.lerp(f, .45); return p.addScaledVector(b.sub(p).setY(0).normalize(), .07); };
  const idleS = shields.map((_, i) => A.idle(81 + i, { base: REST, energy: .03, kinds: ['adjust'] }));
  const noSword = f => { for (const [k, pr] of Object.entries(f.props ?? {})) if (/sword|blade|weapon/i.test(k) && pr) pr.visible = false; };
  const pose = t => {
    const w = rG(t); galen.visible = true;
    act(galen, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, run: w.run, y: GY }, t, pGa.pose(t, { x: w.x, z: w.z, yaw: w.yaw }, { y: GY, lean: .12 * (1 - T.MathUtils.smoothstep(t, T_IN - .2, T_IN + .4)) }));
    shields.forEach((f, i) => { const s = rS[i](t); f.visible = true; noSword(f); act(f, { x: s.x, z: s.z, yaw: s.yaw, phase: s.phase ?? 0, stride: s.stride ?? 0, y: GY }, t, { ...upper(idleS[i](t)), y: GY }); });
    guards.forEach((g, i) => { const m = GD[i]; g.visible = true; let q = { ...grabs[i](t), y: GY }; const k = gripOn(t);
      if (k > .001) { const c = armPoint(i, g), key = 'reach' + SIDE[i], ik = 'ik' + SIDE[i]; q[key] = [c.x, c.y, c.z, k]; const { footL, footR, hips, ...armsQ } = q, r = A.resolve(g, { x: m.x, z: m.z, yaw: m.yaw, y: GY }, armsQ); q = { ...armsQ, footL, footR, hips, [ik]: r.q[ik] }; delete q[key]; }
      act(g, { x: m.x, z: m.z, yaw: m.yaw, y: GY }, t, q); });
  };
  const off = () => { for (const f of shields) f.visible = false; };
  // (parity round, 2026-12-15: BODY S11's picture is two figures, the grab and the face clear: the guards 1.4 m either side of his mark now (was 1.1) so each hand and head stands apart, and the lens higher and a metre farther, three-quarters from the north-east of the gate's line so Galen's face is the middle of the frame between the two guards' near shoulders)
  const cam = pushIn(() => ({ pos: P(-156.6, GY + 3.0, 32.9), look: P(-161.8, GY + 1.3, 32.0), fov: 36, roll: 0 }), { from: S0, rate: .04 });
  return { pose, off, cam, times: { T_IN, T_GRAB } };
}
