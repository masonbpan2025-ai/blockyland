import * as T from 'three';
import * as A from '../../../../cineActing.js';
import * as G from '../../../../cineGesture.js';
import { route, timed } from '../../../../cineGait.js';

// Clip 2's I.1b (642 BC, B-06): "Sorrel takes Qi's place", in the same yard a year later, swept and quiet. Every moment is its skill's: Sorrel's column through the gate and across the yard is crowd-shots' S10 (cineGait's route,
// the same speed and the same steps for every man, so the ranks go in step), the sons kneel as clip 1's Hugh kneels (acting's kneelBeside, A.resolve, the trunk upright), the buckle is held up in both hands (G.hold on world keys, the
// plate between the fists, G6-G7: the son's right fist on one end, Sorin's left on the other on the hand-over frame, nothing beside a fist and nothing through one), taken (G.take) and handed on (G.give / G.take) to Zane; the court bows
// (arm-acting G20: heads and trunks down, no two together); Sorin turns to the yard and lifts the book on a straight arm (body-acting S7, the arm and the book one line, as clip 1's Hugh lifts the block) under camera-shots' S4 low
// lens; the soldiers' cheer is G21 (acting's `cheer`: the sword punched up, the free fist cocked, each one on his own beat and his own pump).
const { PI } = Math, EAST = -PI / 2, WESTY = PI / 2, NORTH = 0, SOUTH = PI, CARRY = [.02, -.5, .5], SKY = [.55, .83, .05];   // (b06b: the game's heads are big, so a straight arm up stands behind the head: straight, but raised 33 degrees out from the vertical, the fist and the book clear of the head and cap)
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b);
const UPRIGHT = { lean: -.3, spine: -.1, twist: -.18, tilt: -.06, headPitch: .34, headYaw: -.24, headRoll: -.07, armL: [-.95, .12], elbowL: -.6, armR: [-.55, .2], elbowR: -1.1, wristR: [1.9, 0, 0] };   // (clip 1's: the kneeler upright, his arms at rest)
// the marks, in the yard's own coordinates: Sorin and Zane at the head of the halted column (XS), the sons kneeling before the palace steps, the guards by the steps
export const XS = -87.1, ZS = 34.0, ZZ = 32.9;
export const KNEELS = { sonC: [-85.4, 26.4], sonD: [-85.4, 28.0], sonE: [-85.4, 29.6], sonF: [-85.4, 31.2], sonB: [-85.4, 32.6], sonA: [-85.9, 34.0] };   // (the one with the buckle at the row's south end, nearest Sorin's soldiers: nobody between him and the south)
export const GUARDS = [[-83.7, 24.0], [-83.7, 37.0]];
const BOW = { sonC: 0, sonD: 1, sonE: 2, sonF: 3, sonB: 4, sonA: 5, g0: 6, g1: 7 };       // the order of the heads going down, .22 s apart

/** c: { P, V, W2, F, act, actR, upper, REST, live, handOf, headOf, sets, S, E, END, FPS, sons: { sonA .. sonF }, zane, sorin, guards: [g0, g1], soldiers: [s0 .. s7] } */
export function makeYear(c) {
  const { P, V, W2, F, act, actR, upper, REST, live, handOf, headOf, sets, S, E, END, FPS, sons, zane, sorin, guards, soldiers } = c;
  const [X0, Z0] = W2(0, 0), wx = x => x + X0, wz = z => z + Z0, px = x => x - X0;
  const M = (x, z, yaw) => ({ x: wx(x), z: wz(z), yaw, y: F });
  const yawOf = f => f.rotation.y;
  const fwdOf = f => V(-Math.sin(yawOf(f)), 0, -Math.cos(yawOf(f)));                   // (a figure at yaw 0 faces -z)
  const rightOf = f => V(Math.cos(yawOf(f)), 0, -Math.sin(yawOf(f)));

  // ---------------------------------------------------------------- the march: one speed, one set of steps (S10), through the gate (leg 1, to the cut) and in to the halt (leg 2)
  const SPEED = 1.8, GX = -172.0;
  const routes = new Map();
  function marchOf(fig, rank, zA, zB, extra = []) {
    const dx = rank === 0 ? 0 : -(2.4 + 2.2 * rank), t0 = S.gatein - 1.0, t1 = S.column + 1.4;
    const leg1 = route([[t0, wx(GX + dx), wz(zA), { yaw: EAST }], [t1, wx(GX + dx + SPEED * (t1 - t0)), wz(zA)]], { leg: fig });
    const keys2 = timed(S.column - .6, E.HALT, [[wx(-96.8 + dx), wz(zB)], [wx(XS + dx), wz(zB)]], { yaw: EAST });
    for (const [t, yaw] of extra) keys2.push([t, wx(XS + dx), wz(zB), { yaw }]);
    const leg2 = route(keys2, { leg: fig });
    routes.set(fig, t => (t < S.column ? leg1(t) : leg2(t)));
  }
  marchOf(sorin, 0, 33.3, ZS, [[S.hand2 - .5, NORTH], [E.TURN_E, EAST], [E.TURN_W, WESTY]]);
  marchOf(zane, 0, 31.9, ZZ, [[S.hand2 - .45, SOUTH], [S.hand2 + 1.4, EAST], [E.TURN_W + .2, WESTY]]);   // (and with Sorin to the yard: his face to the lens of the cutaway)
  soldiers.forEach((s, i) => marchOf(s, Math.floor(i / 2) + 1, i % 2 ? 31.9 : 33.3, i % 2 ? ZZ : ZS));
  const walk = (fig, t, q = { ...upper(REST) }) => { const w = routes.get(fig)(t); return { w, put: (qq = q) => act(fig, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, { ...qq, y: F }) }; };

  // ---------------------------------------------------------------- the buckle: where it is held (the son's right fist at one end of the plate, Sorin's left at the other, then Sorin's and Zane's)
  const M1 = P(-86.5, F + 1.05, 33.7), M2 = P(-87.45, F + 1.1, 33.4);
  const fistRA = () => M1.clone().add(V(.24, 0, 0)), fistLA = () => M1.clone().add(V(.26, -.04, .12));   // (the hand's node is where the key puts it; its fist point is .12 on, along the fingers: the son's fingers point west, Sorin's east)
  const pA = G.perform(sons.sonA);
  G.hold(pA, 0, 'R', { world: fistRA, hand: { palm: 'in' }, elbow: 'out' });
  G.hold(pA, 0, 'L', { world: fistLA, hand: { palm: 'in' }, elbow: 'out' });
  const takeS = (() => { const ps = G.perform(sorin); return { ps, t1: ps.add(E.TAKE1, G.take(sorin, { side: 'L', at: () => M1, off: [-.24, 0, 0], carry: CARRY, wait: 5, lean: .08, look: () => headOf(sons.sonA) })) }; })();
  const ps = takeS.ps, take1 = takeS.t1;
  const give2 = ps.add(E.GIVE2, G.give(sorin, { side: 'L', to: () => M2.clone().add(V(0, 0, .24)), from: { arm: CARRY }, wait: 8, lean: .06, look: () => headOf(zane) }));
  const pZ = G.perform(zane);
  const takeZ = pZ.add(E.GIVE2, G.take(zane, { side: 'R', at: () => M2, off: [0, 0, -.24], carry: CARRY, wait: 5, lean: .06, look: () => headOf(sorin) }));
  // the son's fists let go once Sorin has the plate: the left first, then the right (the fist's own key from where it is to rest)
  const relL = E.TAKE1 + .5, relR = E.TAKE1 + .62;
  pA.add(relL, { L: [{ f: 0, world: fistLA, hand: { palm: 'in' }, elbow: 'out' }, { f: 12, rest: true, ease: 'inout', bow: .06, poleLead: 2 }], body: [{ f: -4, v: {} }, { f: 12, v: {} }], marks: { on: 0 }, frames: 12 });
  pA.add(relR, { R: [{ f: 0, world: fistRA, hand: { palm: 'in' }, elbow: 'out' }, { f: 14, rest: true, ease: 'inout', bow: .06, poleLead: 2 }], body: [{ f: -4, v: {} }, { f: 14, v: {} }], marks: { on: 0 }, frames: 14 });
  // the book up on a straight arm (S7: arm and book one line), held to the end
  const HOLD = Math.round((END - E.RAISE) * FPS) + 10;
  ps.add(E.RAISE, { R: [{ f: 0, rest: true }, { f: 15, body: SKY, elbow: 'out', ease: 'inout', bow: 0, drag: 0 }, { f: 15 + HOLD, body: SKY, elbow: 'out', live: .002 }],
    body: [{ f: -4, v: {} }, { f: 14, v: { lean: -.04, headPitch: -.04 }, ease: 'inout' }, { f: 15 + HOLD, v: { lean: -.04, headPitch: -.04 } }], marks: { top: 15 }, frames: 15 + HOLD });
  const T_Z_TAKEN = takeZ.taken;
  function buckleAt(t) {
    const b = sets.buckle; let ctr, th;
    if (t < take1.taken) { ctr = M1; th = PI; }
    else if (t < T_Z_TAKEN) {
      ctr = handOf(sorin, 'L').add(fwdOf(sorin).multiplyScalar(.12));
      if (t > E.GIVE2 + 11 / FPS) ctr = M2.clone();                                   // (both fists on the plate from the hand-over frame to Zane's grip)
      th = PI;
    } else { ctr = handOf(zane, 'R').add(fwdOf(zane).multiplyScalar(.12)); th = PI / 2; }
    if (t >= S.hand2 - .5 && t < T_Z_TAKEN) th = PI + (PI / 2 - PI) * smooth(S.hand2 - .5, S.hand2 - .05, t);
    b.position.copy(ctr); b.rotation.set(0, th, 0); b.visible = true;
  }

  // ---------------------------------------------------------------- the kneelers and the guards: kneeling upright (clip 1's Hugh), the bow a trunk and head going down on each one's own beat
  const kneelBase = f => A.addPose(A.blendPose(REST, A.posesFor(f).kneelBeside, .95, f), { ...UPRIGHT, lean: -.24, headPitch: .3 });
  const KB = new Map(Object.values(sons).map(f => [f, kneelBase(f)]));
  const bowAt = (name, t) => smooth(E.BOW + BOW[name] * .22, E.BOW + BOW[name] * .22 + .55, t);
  const bowed = (name, base, t) => { const k = bowAt(name, t); return k > 0 ? A.addPose(base, { lean: .3 * k, spine: .08 * k, headPitch: -.5 * k }) : base; };
  function sonAct(name, t) {
    const f = sons[name], [x, z] = KNEELS[name], w = M(x, z, WESTY), base = bowed(name, KB.get(f), t);
    const q = name === 'sonA' ? pA.pose(t, w, { ...base, y: F }) : { ...base, y: F };
    actR(f, { ...w, y: F }, t, q);
  }
  const idleG = guards.map((g, i) => live(61 + i, REST, .03));
  function guardAct(i, t) {
    const [x, z] = GUARDS[i], w = M(x, z, WESTY), k = bowAt('g' + i, t), q = { ...idleG[i](t), y: F };
    actR(guards[i], w, t, k > 0 ? { ...A.addPose(q, { lean: .22 * k, spine: .06 * k, headPitch: -.45 * k }), y: F } : q);
  }

  // ---------------------------------------------------------------- Sorin and Zane (the march, the hand-overs, the turns), the soldiers (the march, the halt, the cheer)
  function sorinAct(t) {
    const { w } = walk(sorin, t), q = ps.pose(t, { x: w.x, z: w.z, yaw: w.yaw, y: F }, { ...upper(REST), y: F });
    act(sorin, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
  }
  function zaneAct(t) {
    const { w } = walk(zane, t), q = pZ.pose(t, { x: w.x, z: w.z, yaw: w.yaw, y: F }, { ...upper(REST), y: F });
    act(zane, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, q);
  }
  const ORDER = [3, 0, 5, 2, 7, 1, 6, 4], CHEERP = soldiers.map(s => A.posesFor(s).cheer);
  const cheerT = i => E.CHEER - .15 + ORDER[i] * .11;
  function soldierAct(i, t) {
    const s = soldiers[i], { w } = walk(s, t), k = smooth(cheerT(i), cheerT(i) + .32, t);
    if (k <= 0) { act(s, { x: w.x, z: w.z, yaw: w.yaw, phase: w.phase ?? 0, stride: w.stride ?? 0, y: F }, t, { ...upper(REST), y: F }); return; }
    const pump = (.09 + .02 * (i % 3)) * Math.sin((t - cheerT(i)) * (2 * PI) * (3.0 + .25 * (i % 4)) + i) * k;
    const q = A.blendPose(REST, CHEERP[i], k * (.9 + .02 * i), s), p = { ...q, armR: [q.armR[0] + pump, q.armR[1]] };
    actR(s, { x: w.x, z: w.z, yaw: w.yaw, y: F }, t, { ...p, y: F });
  }

  const pose = t => {
    sorinAct(t); zaneAct(t);
    for (const n of Object.keys(sons)) sonAct(n, t);
    for (const i of [0, 1]) guardAct(i, t);
    soldiers.forEach((_, i) => soldierAct(i, t));
    buckleAt(t);
  };
  const figures = [sorin, zane, ...guards, ...soldiers];

  // ---------------------------------------------------------------- the lenses (fixed lenses with a push on every hold; the column's is a dolly drawing back)
  const sorinX = t => px(routes.get(sorin)(t).x);
  const colCam = t => { const s0 = sorinX(S.column), x = s0 + 6.4 + .55 * (sorinX(t) - s0); return { pos: P(x, F + 1.5, 37.2), look: P(sorinX(t) - 1.2, F + 1.55, 33.3), fov: 36 }; };
  const lens = {
    gatein: { pos: P(-155, F + 1.55, 38.0), look: P(-166.5, F + 1.6, 32.4), fov: 38, rate: .03 },
    kneel: { pos: P(-91.4, F + 1.15, 41.6), look: P(-85.6, F + 1.0, 30.6), fov: 42, rate: .012 },
    hand1: { pos: P(-86.6, F + 1.45, 41.0), look: P(-86.6, F + 1.1, 33.7), fov: 26, rate: .004 },
    hand2: { pos: P(-90.0, F + 1.35, 33.4), look: P(-87.3, F + 1.3, 33.4), fov: 66, rate: .006 },   // (B-06b: both heads and the plate between their hands: 2.7 m off, 46 degrees, the middle at the eyes)
    bow: { pos: P(-90.3, F + 1.7, 39.6), look: P(-85.8, F + .95, 30.6), fov: 40, rate: .008 },
    zcut: { pos: P(-90.4, F + 1.3, 31.4), look: P(-87.3, F + 1.35, 33.0), fov: 54, rate: .015 },   // (B-06b: Zane's face and the buckle at his hip, the sons bowed behind him)
    hero: { pos: P(-90.5, F + .6, 35.1), look: P(-87.1, F + 1.95, 34.0), fov: 52, rate: .004 },   // (B-06b, clip 3's flash: from the soldiers' side, 3.6 m off and low, Sorin turned to it, nobody before him; probes 7-8: the game's heads are big, so the straight arm (hand 2.2 m) stands beside his head only when he faces the lens, the arm to the lens's left)
    cheer: { pos: P(-89.6, F + 1.55, 38.6), look: P(-94.6, F + 1.65, 33.6), fov: 40, rate: .02 },
  };
  const probe = () => ({ M1: M1.toArray().map(v => +v.toFixed(2)), M2: M2.toArray().map(v => +v.toFixed(2)), take1: take1.taken, takeZ: T_Z_TAKEN, give2: [give2.out, give2.taken] });
  return { pose, figures, lens, colCam, sorinX, routes, probe, pA, ps, pZ, take1, takeZ, give2, bowAt, cheerT, BOW };
}
