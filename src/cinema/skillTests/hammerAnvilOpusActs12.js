// Acts I and II of the Opus build of The Hammer and Anvil (ANNOTATED_STORY.md section 4, S01-S23): each shot a set piece
// of full figures placed by the plan's bands and acting what it scripts, on the closed skills' calls; the copies, the big
// views and the arrows in the sky are the battle's.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import * as R from '../cineRide.js';
import * as AB from '../cineArmyBattle.js';
import * as CS from '../cineCrowdShots.js';
import { route } from '../cineGait.js';
import { frameFor, pushIn, truck, travelCam, impactCam } from '../cineCamera.js';
import { v, F, D2R, clamp, lerp, ease, smooth, yawOfBearing, lensAt, markOf, headOf, few, cam, stander, runner, trackPath, trackKeys, shifted, solveBlow, cutAt, cutPoses, guardAt, BRACE, straightKeys, dropProp } from './hammerAnvilOpusKit.js';

const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] }, KNEEL = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };
const sideOn = (from, to) => Math.atan2(to[1] - from[1], -(to[0] - from[0]));   // (the bow hand, the left, toward the target: archeryMoves.js sideOn for 'L')
const ids = (u, list) => list.map(i => `${u}:${i}`);

export function createActs12(ctx) {
  const { GY, B, F: P, H, T: TT, E, beat, scene } = ctx, groundAt = () => GY, pieces = {};
  const mount = (horse, rider) => R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; ctx.pose(rider, { x, z, yaw, phase: 0, stride: 0 }, ctx.now, rest); });
  const EAST = yawOfBearing(90), WEST = yawOfBearing(270);
  const dustOf = (p, a, b) => { try { ctx.events.push(...R.dustEvents(p, { from: a, to: b, amount: .9 })); } catch { /* a path outside its span */ } };
  const snap = (t, list) => { for (const [who, emotion, o] of list) beat(t, who, emotion, { snap: true, ...(o ?? {}) }); };

  // ================================================================== Haldor's ride (section 5.5): mounted the whole film
  const HALDOR_KEYS = [[-1, -27.5, 0, { stop: true }], [5.15, -27.5, 0], [6.1, -26.95, 0], [8.9, -29.5, 13], [15.0, -17, 13], [31.0, -17, 13], [34.2, -3, 13], [48.0, -3, 13], [51.87, 10.5, 13], [54.5, 10.5, 13]];
  const HP = R.ridePath(HALDOR_KEYS, { horse: H.HALDOR, groundAt, yaw0: R.headingOf(1, 0) });
  const MH = mount(H.HALDOR, P.HALDOR);
  const HAL = P.HALDOR, ARM = {
    low: A.reach(HAL, {}, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }),
    dip: A.reach(HAL, {}, { side: 'R', toward: [.5, -.6, -.6], extend: .8, blade: [.2, -.2, -.95] }),
    up: A.reach(HAL, {}, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }),
    level: A.reach(HAL, {}, { side: 'R', toward: [.12, -.05, 1], extend: 1, blade: 'arm' }),
    side: A.reach(HAL, {}, { side: 'R', toward: [.5, -.85, -.1], extend: .95, blade: [.1, -.5, .85] }),
  };
  const mixArm = (a, b, k) => A.blendPose(a, b, clamp(k), HAL, true);
  /** Haldor's sword arm through S01-S03: low; the dip (wind 8); straight up in 3 (f16-f18); held alive to f31; down and round to level f32-f47; held. */
  const T3 = TT.order, f3 = n => T3 + n * F;
  const haldorArm = s => { if (s < f3(8)) return ARM.low; if (s < f3(16)) return mixArm(ARM.low, ARM.dip, ease((s - f3(8)) / (8 * F))); if (s < f3(19)) return mixArm(ARM.dip, ARM.up, ((s - f3(16)) / (3 * F)) ** 1.3);
    if (s < f3(32)) { const c = A.addPose(ARM.up, { armR: [.03 * Math.sin((s - f3(19)) * 9), .03 * Math.cos((s - f3(19)) * 9)] }); return c; } if (s < f3(45)) return mixArm(ARM.up, ARM.level, ease((s - f3(32)) / (13 * F))); return A.addPose(ARM.level, { armR: [.012 * Math.sin(s * 5), 0] }); };
  function haldorAt(s, extra = null) { H.HALDOR.visible = true; ctx.now = ctx.nowT ?? s; return MH.ride(HP.at(s), { path: HP, hands: 'left', extra: { ...(extra ?? haldorArm(s)) } }); }

  // ================================================================== S01 plan
  { const wide = CS.turningWide({ at: 0, len: 2.7, centre: [-8, GY, 20], az: [-52, -30], r: [124, 116], h: [58, 52], drift: [3, -4], fov: 46, roll: [-1.5, 1.5] });
    const chief = stander(ctx, P.CHIEF, { mark: [3.2, 0], yaw: WEST, base: 'heroStand', seed: 7 });
    pieces.plan = { pose: (s, t) => { haldorAt(s); chief(s, t); }, cam: t => CS.deepLens(wide(t), v(-8, GY + 1, 20), 9), big: true, subject: [] }; }

  // ================================================================== S02 haldorFace
  { snap(TT.haldorFace, [['HALDOR', 'calm', { look: v(12, GY + 1.6, -22) }]]); beat(3.10, 'HALDOR', 'calm', { look: v(12, GY + 1.6, 22), blink: false }); beat(3.33, 'HALDOR', 'resolve', { blink: false });
    haldorAt(2.72); const c0 = frameFor(HAL, { size: 2.3, height: 'chest', side: 'frontRight', tilt: 6, fov: 30, x: .08 }), base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: TT.haldorFace, rate: .08, arc: 2 });
    pieces.haldorFace = { pose: s => haldorAt(s), cam: t => CS.fewLens(base(t), headOf(HAL), { behind: 9 }), subject: [HAL], face: true }; }

  // ================================================================== S03 order: his sword up, then levelled; his four guards answer
  { const M = [-27.5, 0], beta = 125, mk = markOf(M, beta), G = ['QF1', 'QF2', 'QF3', 'QF4'].map(n => P[n]);
    const seat = [[-2.5, -.2, 'heroStand', 70], [-1.3, .25, 'shieldBrace', 71], [1.35, -.25, 'shoulderArms', 72], [2.6, .15, 'crouchReady', 73]];
    const answer = [f3(30), f3(35), f3(26), f3(41)];
    const G4 = G.map((fig, k) => { const [s0, d0, base, seed] = seat[k], Pp = A.posesFor(fig), up = A.addPose(Pp.cheer, { twist: .1 * (k - 1.5) });
      return stander(ctx, fig, { mark: mk(s0, d0), yaw: EAST + [.25, .1, -.2, .35][k], base, seed, carry: k === 1 ? { L: 'board', R: 'rest' } : 'R',
        beats: [{ name: 'he answers', at: answer[k], wind: Pp.cheerWind, hit: up, anticipation: 5, strike: 3, hold: k === 3 ? 8 : 10, settle: 12, then: k === 3 ? Pp.ready : A.blendPose(up, Pp.heroStand, .35) }],
        extra: s => ({ headYaw: [.35, .45, .3, .5][k] * smooth(answer[k] - .5, answer[k] - .3, s) * (1 - smooth(answer[k] + .4, answer[k] + .8, s)) }) }); });
    snap(T3, [['HALDOR', 'resolve'], ['QF1', 'notice', { look: 'HALDOR' }], ['QF2', 'resolve', { look: v(12, GY + 1.6, 0) }], ['QF3', 'notice', { look: 'HALDOR' }], ['QF4', 'doubt']]);
    beat(4.10, 'HALDOR', 'fury', { blink: false }); beat(4.30, 'HALDOR', 'shout', { blink: false }); beat(4.85, 'HALDOR', 'fury'); beat(5.15, 'HALDOR', 'shout', { look: v(12, GY + 1.6, 0), blink: false });
    beat(4.55, 'QF1', 'fury'); beat(4.72, 'QF1', 'shout', { blink: false }); beat(5.20, 'QF1', 'resolve', { look: v(12, GY + 1.6, 0) });
    beat(4.50, 'QF2', 'resolve', { look: 'HALDOR' }); beat(4.85, 'QF2', 'shout', { blink: false }); beat(5.35, 'QF2', 'fury');
    beat(4.50, 'QF3', 'shout', { blink: false }); beat(5.00, 'QF3', 'fury', { look: v(12, GY + 1.6, 0) });
    beat(4.60, 'QF4', 'notice', { look: 'HALDOR' }); beat(5.05, 'QF4', 'resolve'); beat(5.30, 'QF4', 'shout', { blink: false });
    const poseAll = (s, t) => { haldorAt(s); G4.forEach(g => g(s, t)); };
    poseAll(4.37, 4.37); const c0 = frameFor(HAL, { size: .46, height: 'knee', side: 35, fov: 40, weapon: 1, also: G, margin: .1 });
    const base = pushIn(truck(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: T3, across: .12 }), { from: T3, rate: .03, arc: 1.5 });
    // the centre block's swords go up behind, each on his own beat from f24 (cineArmy's brandish)
    const brandish = (st, s) => (st.unit !== 'qiInf2' ? 0 : smooth(f3(24) + .6 * AB.rnd(st.idx, 7), f3(30) + .6 * AB.rnd(st.idx, 7), s) * (.6 + .4 * Math.abs(Math.sin(s * (2.2 + AB.rnd(st.idx, 8)) + st.idx))));
    pieces.order = { pose: poseAll, cam: t => few(base(t), [HAL, ...G], 9), subject: [HAL, ...G], crowd: { mod: (e, st, s) => { const b = brandish(st, s); if (b > 0) { e.brandish = b; e.expr = 'fierce'; } } } }; }

  // ================================================================== S04 chief: the axe up; his four set their boards
  { const T4 = TT.chief, f4 = n => T4 + n * F, M = [3.2, 0], beta = 222, mk = markOf(M, beta), Rs = ['RF1', 'RF2', 'RF3', 'RF4'].map(n => P[n]);
    const PC = A.posesFor(P.CHIEF), UP = { ...PC.commandRaise, ...A.reach(P.CHIEF, PC.commandRaise, { side: 'R', toward: [.25, 1, .1], extend: 1, blade: 'arm' }) }, GUARD = A.addPose(PC.ready, { lean: .08 });
    const chief = stander(ctx, P.CHIEF, { mark: mk(0, -.3), yaw: WEST, base: 'hunch', seed: 7, carry: 'R',
      beats: [{ name: 'stand!', at: f4(21), wind: PC.commandDip, hit: UP, anticipation: 6, strike: 3, hold: 13, settle: 10, then: GUARD, give: .15 }] });
    const seat = [[-2.5, .2, 33], [-1.25, -.15, 26], [1.3, .1, 29], [2.55, -.1, 38]], bases = ['restStand', 'heroStand', 'heroStand', 'restStand'];
    const R4 = Rs.map((fig, k) => { const [s0, d0, f] = seat[k], Pp = A.posesFor(fig), brace = A.addPose(Pp.shieldBrace, { lean: .04 * k, twist: -.1 + .07 * k }), crush = Pp.shieldCrush;
      return stander(ctx, fig, { mark: mk(s0, d0), yaw: WEST + [-.15, .12, -.08, .2][k], base: bases[k], seed: 30 + k, carry: { L: 'board', R: 'rest' },
        beats: [{ name: 'the board up', at: f4(f), wind: Pp.ready, hit: k === 3 ? crush : brace, anticipation: 3, strike: 5, hold: 10, settle: 8, then: k === 3 ? A.blendPose(crush, brace, .7) : brace }] }); });
    snap(T4, [['CHIEF', 'contempt', { look: v(-27.5, GY + 2.9, 0) }], ['RF1', 'doubt', { look: 'CHIEF' }], ['RF2', 'resolve', { look: v(-27.5, GY + 2.9, 0) }], ['RF3', 'notice', { look: v(-27.5, GY + 2.9, 0) }], ['RF4', 'fear', { look: v(-27.5, GY + 2.9, 0) }]]);
    beat(6.03, 'CHIEF', 'fury', { blink: false }); beat(6.33, 'CHIEF', 'shout', { blink: false }); beat(6.95, 'CHIEF', 'fury');
    beat(6.60, 'RF1', 'resolve', { look: v(-27.5, GY + 2.9, 0) }); beat(6.45, 'RF2', 'fury'); beat(6.55, 'RF3', 'resolve'); beat(6.75, 'RF4', 'resolve');
    const poseAll = (s, t) => { chief(s, t); R4.forEach(g => g(s, t)); };
    poseAll(6.45, 6.45); const c0 = frameFor(P.CHIEF, { size: .62, height: 'waist', side: -48, fov: 40, weapon: 1, also: Rs, margin: .08 });
    const base = pushIn(truck(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: T4, across: -.10 }), { from: T4, rate: .04 });
    const ripple = (st, s) => (st.unit !== 'rdInf2' ? 0 : smooth(f4(28) + .7 * AB.rnd(st.idx, 9), f4(34) + .7 * AB.rnd(st.idx, 9), s));
    pieces.chief = { pose: poseAll, cam: t => few(base(t), [P.CHIEF, ...Rs], 9), subject: [P.CHIEF, ...Rs], crowd: { mod: (e, st, s) => { const g = ripple(st, s); if (g > 0) e.guard = Math.max(e.guard ?? 0, g); } } }; }

  // ================================================================== S05 stepOff, S08 anvilMarch: five of the anvil, 8.5 m ahead of the south block's front
  const QF5 = ['QF5', 'QF6', 'QF7', 'QF8', 'QF9'].map(n => P[n]), WHO5 = A.groupRun(5, 31);
  { const T5 = TT.stepOff, f5 = n => T5 + n * F, beta = 140, M0 = [-27.9, 30.4], mk = markOf(M0, beta), seat = [[-2.5, 0, 10], [-1.25, .2, 5], [0, -.15, 2], [1.25, .15, 7], [2.5, -.1, 13]];
    const R5 = QF5.map((fig, k) => { const [s0, d0, st] = seat[k], [x, z] = mk(s0, d0), go = f5(st);
      return runner(ctx, fig, [[T5 - 1, x, z], [go, x, z], [go + .8, x + 1.1, z], [go + 2.0, x + 4.6, z], [go + 6, x + 16.6, z]], { carry: 'shield', who: WHO5[k], weight: 1, extra: s => (s < go + .25 ? { headYaw: k === 3 ? .4 * smooth(f5(4), f5(7), s) * (1 - smooth(f5(9), f5(11), s)) : 0 } : {}) }); });
    snap(T5, [['QF5', 'resolve'], ['QF6', 'fury'], ['QF7', 'resolve'], ['QF8', 'notice'], ['QF9', 'doubt']]);
    beat(7.93, 'QF6', 'shout', { blink: false }); beat(7.60, 'QF7', 'fury'); beat(7.75, 'QF8', 'resolve'); beat(8.00, 'QF9', 'resolve');
    const Mt = t => [M0[0] + 2 * clamp((t - T5) / 1.0), M0[1]];
    const lens = t => { const k = clamp((t - T5) / 1.0), m = Mt(t), p = lensAt(m, beta, lerp(5.4, 4.9, k)); return cam([p[0], GY + lerp(.35, .6, k), p[1]], [m[0] + .4, GY + 1.15, m[1]], 40); };
    pieces.stepOff = { pose: (s, t) => R5.forEach(g => g(s, t)), cam: t => few(lens(t), QF5, 8.5), subject: QF5, hide: ids('qiInf3', [7, 8, 9, 10, 11]) }; }
  { const T8 = TT.anvilMarch, M0 = [-16.2, 30.4], V8 = 3.2, beta = 106, mk = markOf(M0, beta), seat = [[-2.4, .1], [-1.2, -.1], [0, .15], [1.2, -.15], [2.4, 0]];
    const R8 = QF5.map((fig, k) => { const [x, z] = mk(...seat[k]); return runner(ctx, fig, [[T8 - 3, x - V8 * 3, z], [T8 + 3, x + V8 * 3, z]], { carry: 'shield', who: WHO5[(k + 2) % 5], weight: 1,
      extra: s => (k === 3 ? { headPitch: -.45 * smooth(T8 + 20 * F, T8 + 24 * F, s) * (1 - smooth(T8 + 30 * F, T8 + 34 * F, s)) } : {}) }); });
    snap(T8, [['QF5', 'fury'], ['QF6', 'resolve'], ['QF7', 'resolve'], ['QF8', 'resolve'], ['QF9', 'fury']]);
    beat(11.65, 'QF6', 'shout', { blink: false }); beat(12.20, 'QF6', 'fury'); beat(12.07, 'QF8', 'notice', { look: v(-5, GY + 12, 28) }); beat(12.53, 'QF8', 'resolve', { look: v(12, GY + 1.6, 30) }); beat(12.40, 'QF9', 'shout', { blink: false });
    const band = t => ({ x: M0[0] + V8 * (t - T8), z: M0[1] });
    const tc = travelCam(band, { side: 1, dist: 1.6, height: 1.15, ground: GY, lookUp: 1.45, ahead: 5.6, gain: -.3, aim: 1, fov: 38, from: T8 });
    const lens = t => { const c = tc(t); c.look.y += lerp(0, 1.15, smooth(T8, E.anvilMarch, t)); return c; };
    pieces.anvilMarch = { pose: (s, t) => R8.forEach(g => g(s, t)), cam: t => few(lens(t), QF5, 8.5), subject: QF5, hide: ids('qiInf3', [7, 8, 9, 10, 11]), sky: true }; }

  // ================================================================== S06 archersReady, S07 firstVolley; S24 archersOrder (the second stand)
  const ARCH = ['AR1', 'AR2', 'AR3', 'AR4'].map(n => P[n]), kneel = [true, false, true, false];
  const KA = ARCH.map(fig => { const k = { fig, t: 0 }; k.archer = AR.createArcher(fig, { hand: 'L', root: scene, cheek: .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; ctx.pose(fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); return k; });
  const archerStand = (M, beta, seats) => { const mk = markOf(M, beta); return ARCH.map((fig, i) => { const [x, z] = mk(...seats[i + 1]), R0 = A.resolve(fig, { x, z, yaw: sideOn([x, z], [x + 60, z]), y: GY }, kneel[i] ? KNEEL : STANCE);
    return s => ({ ...R0.q, x: R0.x, z: R0.z, yaw: R0.yaw, y: GY, lean: (kneel[i] ? .05 : 0) + .012 * Math.sin(s * 1.7 + i), tilt: .012 * Math.sin(s * 1.3 + i * 2.1), spine: -.012 * Math.sin(s * 2.3 + i * 3.3) }); }); };
  const skyPoint = (body, deg) => { const b = body(0), x = b.x + 34.5, z = b.z; return [x, GY + 1.5 + 45 * Math.sin(deg * D2R), z]; };
  const PCAP = A.posesFor(P.CAP), CAP_UP = A.pointArm(P.CAP, A.addPose(PCAP.heroStand, { lean: -.06, headPitch: .1 }), [.22, 1, .12], { side: 'R', via: 'side' }), CAP_DOWN = A.pointArm(P.CAP, A.addPose(PCAP.commandPoint, { lean: .12 }), [.1, .02, 1], { side: 'R' });
  function captainOf(mark, up, down) {
    return stander(ctx, P.CAP, { mark, yaw: EAST + .35, base: 'heroStand', seed: 41, kinds: ['chinUp', 'glance'],
      beats: [...(up ? [{ name: 'draw!', at: up, wind: A.addPose(PCAP.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: CAP_UP, anticipation: 5, strike: 3, hold: Math.round((down - up) / F) - 10, settle: 2, give: .2, then: CAP_UP }] : []),
        { name: 'loose!', at: down, wind: A.addPose(CAP_UP, { lean: -.1, spine: -.06 }), hit: CAP_DOWN, anticipation: 4, strike: 3, hold: 16, settle: 10, give: .2, then: A.addPose(PCAP.heroStand, { headPitch: .2 }) }] }); }
  function volleyOf(order, since, seed, bodies) {
    const ORD = AR.rankOrder(4, { order, react: [.2, .5], seed, since });
    const seqs = KA.map((k, i) => k.archer.shots([{ release: ORD[i].release, speed: 50, arc: 'low', target: skyPoint(bodies[i], 41 + i * .6), beats: { ...ORD[i].beats }, bodyAt: bodies[i], sink: .1, then: 'lower', name: `${k.fig.name} into the sky` }]));
    AR.solveShots(seqs); return { ORD, seqs };
  }
  const hideAfter = (seq, s) => { for (const sh of seq.list) if (s > sh.release + .5) { if (sh.mesh) sh.mesh.visible = false; if (sh.streak) sh.streak.visible = false; } };
  { // first stand (S06, S07)
    const M = [-49.5, 26.3], seats = [[-2.6, -.25], [-1.3, 0], [-.1, .15], [1.15, -.05], [2.35, .1]], bodies = archerStand(M, 150, seats), [cx, cz] = markOf(M, 150)(...seats[0]);
    const V1 = volleyOf(10.40, 8.40, 11, bodies), cap = captainOf([cx, cz], 8.40 + 11 * F, 10.40);
    const hide = ids('qiArch2', [4, 5, 6, 7, 12, 13, 14, 15]);
    const pose = (s, t) => { cap(s, t); KA.forEach((k, i) => { k.t = t; V1.seqs[i].at(s, bodies[i](s)); hideAfter(V1.seqs[i], s); }); };
    snap(TT.archersReady, [['CAP', 'notice'], ['AR1', 'notice'], ['AR2', 'fury'], ['AR3', 'notice'], ['AR4', 'doubt']]);
    beat(8.67, 'CAP', 'fury'); beat(8.82, 'CAP', 'shout', { blink: false }); beat(9.15, 'CAP', 'fury'); beat(9.00, 'AR1', 'fury'); beat(9.25, 'AR3', 'fury'); beat(8.90, 'AR4', 'notice');
    snap(TT.firstVolley, [['CAP', 'fury'], ['AR2', 'fury'], ['AR3', 'fury'], ['AR1', 'notice'], ['AR4', 'notice']]);
    beat(10.30, 'CAP', 'shout', { blink: false }); beat(10.85, 'CAP', 'notice', { look: v(10, GY + 18, 26) }); beat(10.40, 'AR1', 'fury', { blink: false }); beat(10.50, 'AR4', 'fury', { blink: false });
    for (const [i, n] of ['AR1', 'AR2', 'AR3', 'AR4'].entries()) beat(V1.ORD[i].release + .25, n, 'notice', { look: v(10, GY + 16, 26) });
    const figs = [P.CAP, ...ARCH], lens6 = t => { const m = [M[0] - .5 * (t - TT.archersReady), M[1]], p = lensAt(m, 150, 6.0); return cam([p[0], GY + .7, p[1]], [m[0], GY + 1.3, m[1]], 42); };
    const lens7 = t => { const p = lensAt(M, 142, 5.0 - .1 * (t - TT.firstVolley)); return cam([p[0], GY + 1.45, p[1]], [M[0], GY + 1.35, M[1]], 34); };
    pieces.archersReady = { pose, cam: t => few(lens6(t), figs, 9), subject: figs, hide };
    pieces.firstVolley = { pose, cam: t => few(lens7(t), figs, 9), subject: figs, hide, sky: true, skip: hide };
    ctx.volley1 = V1;
  }
  { // second stand (S24): 9 m behind the anvil's rear rank
    const M = [-29.9, 26.3], seats = [[-2.6, -.2], [-1.3, .1], [-.05, -.1], [1.2, .05], [2.4, -.05]], bodies = archerStand(M, 128, seats), [cx, cz] = markOf(M, 128)(...seats[0]);
    const V2 = volleyOf(28.167, 27.2, 9, bodies), cap = captainOf([cx, cz], 27.0, 28.167);
    const hide = ids('qiArch2', [4, 5, 6, 7, 12, 13, 14, 15]);
    const pose = (s, t) => { cap(s, t); KA.forEach((k, i) => { k.t = t; V2.seqs[i].at(s, bodies[i](s)); hideAfter(V2.seqs[i], s); }); };
    snap(TT.archersOrder, [['CAP', 'fury'], ['AR1', 'fury'], ['AR2', 'fury'], ['AR3', 'fury'], ['AR4', 'fury']]);
    beat(28.13, 'CAP', 'shout', { blink: false }); beat(28.60, 'CAP', 'notice', { look: v(12, GY + 18, -10) }); beat(29.10, 'CAP', 'fury'); beat(29.25, 'CAP', 'shout', { blink: false });
    for (const [i, n] of ['AR1', 'AR2', 'AR3', 'AR4'].entries()) { beat(V2.ORD[i].release + .25, n, 'notice', { look: v(12, GY + 16, -10) }); beat(V2.ORD[i].release + .9, n, 'fury'); }
    const figs = [P.CAP, ...ARCH], lens = t => { const k = t - TT.archersOrder, p = lensAt(M, 128, 5.6); return cam([p[0], GY + 1.5, p[1] + .4 * k], [M[0], GY + 1.3, M[1] + .4 * k], 38); };
    pieces.archersOrder = { pose, cam: t => few(lens(t), figs, 9), subject: figs, hide, sky: true, skip: hide };
    ctx.volley2 = V2;
  }

  // ================================================================== S09 volleySky
  pieces.volleySky = { pose: () => {}, cam: t => { const k = clamp((t - TT.volleySky) / (20 * F)), look = v(lerp(-17, 2, k), GY + lerp(12.5, 7.5, k), lerp(22, 26, k)); return CS.deepLens({ pos: v(-4, GY + 1.3, 47), look, fov: 52, roll: lerp(-3, 0, k) * D2R }, look, 8); }, big: true, sky: true, subject: [] };

  // ================================================================== S10 volleyLands, S11 peek; S25 volley2Lands: arrows onto boards (the leg "onto the boards", 2.7)
  const VI = 45, DOWN = 45 * D2R, G = 9.8, LEAD = 2.0;
  /** The board over the head, tipped up toward the arrows (from the west): cineSwordFight.aimBoard on a raised shield arm. */
  const overHead = (fig, k = 1) => { const Pp = A.posesFor(fig), up = { ...Pp.shieldBrace, armL: [2.35, -.25], elbowL: .45, lean: .18, spine: .08, headPitch: .12 };
    return A.blendPose(Pp.shieldBrace, up, k, fig); };
  function landingSet({ T0, M, beta, names, seats, ids: copies, bodies: plan, struck, shafts, wayDeg = 90 }) {
    const mk = markOf(M, beta), figs = names.map(n => P[n]), way = [Math.sin(wayDeg * D2R), -Math.cos(wayDeg * D2R)];
    const hits = new Map(figs.map(f => [f.name, []]));
    for (const a of shafts) if (a.into !== 'snow' && a.into !== struck?.name) hits.get(a.into)?.push({ t: a.t, dir: [way[0], way[1]], w: .9, side: (a.at?.[0] ?? 0) * 3 });
    const acts = figs.map((fig, k) => { const [s0, d0] = seats[k], Pp = A.posesFor(fig), up = A.addPose(overHead(fig), { twist: .08 * (k - 2), headYaw: .1 * (k - 2) });
      const b = plan[k] ?? {}; const beats = [{ name: 'the board over his head', at: b.up, wind: Pp.shieldBrace, hit: up, anticipation: 2, strike: 5, hold: 30, settle: 6, then: up }, ...(b.beats ? b.beats(Pp, up) : [])];
      return { fig, mark: mk(s0, d0), yaw: WEST + [.1, -.08, .05, -.12, .14][k], fn: A.act(fig, { base: A.idle(60 + k, { base: Pp.heroStand, kinds: ['shiftFoot', 'glance'], carry: { L: 'board', R: 'rest' } }), beats: beats.map(x => ({ show: false, ...x })) }), b }; });
    let fall = null, dropped = null;
    function poseOne(k, s, t) { const a = acts[k];
      if (struck && a.fig === struck.fig && fall && s >= struck.t) { const q = fall(s), { x, z, yaw, ...rest } = q; ctx.pose(a.fig, { x, z, yaw, phase: 0, stride: 0 }, t, rest); dropped?.(s); return; }
      dropped?.hide?.(); const st = AR.stagger(hits.get(a.fig.name) ?? [], s, { mass: 1, facing: a.yaw }), ex = a.b.extra ? a.b.extra(s) : {}; let p = A.addPose(a.fn(s), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch }); p = A.addPose(p, Object.fromEntries(Object.entries(ex).filter(([, x]) => x !== undefined)));
      const r = A.resolve(a.fig, { x: a.mark[0] + st.push[0], z: a.mark[1] + st.push[1], yaw: a.yaw, y: GY }, p); ctx.pose(a.fig, r, t, r.q); }
    const poseAll = (s, t) => { for (let k = 0; k < acts.length; k++) poseOne(k, s, t); };
    if (struck) { const a = acts.find(q => q.fig === struck.fig), Pp = A.posesFor(a.fig); fall = A.collapse(a.fig, { at: struck.t, kind: struck.kind, from: Pp.shieldBrace, mark: { x: a.mark[0], z: a.mark[1], yaw: a.yaw }, dir: struck.dir, ground: GY });
      dropped = dropProp(scene, a.fig.props.weapon, s => poseOne(acts.indexOf(a), s, s), struck.t + 2 * F, [.4, -.3], GY); }
    // where each shaft ends, solved once on the posed figures at its arrival; it rides what it is in
    const solved = shafts.map(a => { poseAll(a.t, a.t); for (const f of figs) f.updateMatrixWorld(true);
      const vx = VI * Math.cos(DOWN), dir = v(way[0] * vx, -VI * Math.sin(DOWN), way[1] * vx).normalize();
      if (a.into === 'snow') { const p = v(a.at[0], GY - .12, a.at[1]); return { ...a, world: p, dir }; }
      const fig = P[a.into]; if (a.body) { const p = fig.chest.localToWorld(v(.04, .3, -(fig.spec?.torso?.size?.[2] ?? .3) / 2 + .1)); return { ...a, part: fig.chest, local: fig.chest.worldToLocal(p.clone()), ldir: dir.clone().transformDirection(fig.chest.matrixWorld.clone().invert()), dir }; }
      const sh = fig.props.shield, face = sh.userData.face ?? .185, p = sh.localToWorld(v(a.at[0] * .55, -face + .035, a.at[1] * .8)); return { ...a, part: sh, local: sh.worldToLocal(p.clone()), ldir: dir.clone().transformDirection(sh.matrixWorld.clone().invert()), dir }; });
    const arrows = s => solved.map(a => { const tau = a.t - s; if (tau > LEAD) return null;
      if (tau <= 0) { if (a.part) { a.part.updateMatrixWorld(true); const tip = a.part.localToWorld(a.local.clone()), d = a.ldir.clone().transformDirection(a.part.matrixWorld); return { tip: tip.toArray(), d: d.toArray(), streak: 0 }; } return { tip: a.world.toArray(), d: a.dir.toArray(), streak: 0 }; }
      const tip = a.part ? (a.part.updateMatrixWorld(true), a.part.localToWorld(a.local.clone())) : a.world, vx = VI * Math.cos(DOWN), vy = -VI * Math.sin(DOWN);
      const p = [tip.x - way[0] * vx * tau, tip.y - vy * tau - .5 * G * tau * tau, tip.z - way[1] * vx * tau], d = v(way[0] * vx, vy + G * tau, way[1] * vx).normalize();
      return { tip: p, d: d.toArray(), streak: Math.hypot(vx, vy + G * tau) / 30 }; }).filter(Boolean);
    return { figs, poseAll, arrows, acts, copies };
  }
  { // S10, S11
    const T10 = TT.volleyLands, f10 = n => T10 + n * F, names = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], seats = [[-2.5, .1], [-1.25, -.1], [0, 0], [1.25, .15], [2.5, -.1]], M = [12.2, 30.7];
    const tStruck = 14.37;
    const plan = [
      { up: f10(2) },                                                                                   // RF9: holds, his jaw set
      { up: f10(6), extra: s => ({ hips: [0, 0, .12 * smooth(f10(33), f10(40), s)], lean: -.05 * smooth(f10(33), f10(40), s) }) },   // RF8: a step back, his board still up
      { up: f10(0), extra: s => ({ headPitch: -.12 * smooth(f10(32), f10(35), s) }) },                 // RF7: steady under two shafts; f32 shouts at the Qi line
      { up: f10(4), beats: (Pp, up) => [{ name: 'down under it', at: f10(33), wind: up, hit: A.addPose(Pp.shieldCrush, { armL: [2.0, -.3], elbowL: .7 }), anticipation: 2, strike: 4, hold: 20, settle: 6, then: A.addPose(Pp.shieldCrush, { armL: [2.0, -.3], elbowL: .7 }) }], extra: s => ({ headYaw: -.6 * smooth(f10(30), f10(33), s) }) },   // RF6
      { up: f10(8), extra: s => ({ armL: [-.55 * smooth(f10(18), f10(24), s), 0], lean: -.04 * smooth(f10(18), f10(24), s) }) },     // RF5: lets his board down a hand to look
    ];
    const BOARD = (n, at) => ({ into: n, at }), shafts = [
      { t: f10(10), ...BOARD('RF7', [.2, .3]) }, { t: f10(12), into: 'snow', at: [11.0, 31.3] }, { t: f10(14), ...BOARD('RF9', [-.3, .1]) }, { t: f10(17), ...BOARD('RF6', [.1, -.2]) },
      { t: f10(19), into: 'snow', at: [12.9, 29.0] }, { t: f10(21), ...BOARD('RF8', [.3, .2]) }, { t: f10(24), ...BOARD('RF7', [-.25, -.3]) }, { t: tStruck, into: 'RF5', body: true },
      { t: f10(29), into: 'snow', at: [10.4, 28.6] }, { t: f10(31), ...BOARD('RF9', [.2, -.35]) }, { t: f10(34), ...BOARD('RF6', [-.3, .25]) }, { t: f10(38), into: 'snow', at: [11.6, 33.9] },
      { t: f10(41), into: 'snow', at: [13.6, 32.6] }, { t: TT.peek + 4 * F, into: 'snow', at: [12.0, 30.2] }, { t: TT.peek + 9 * F, ...BOARD('RF7', [.05, .05]) },
    ];
    const L = landingSet({ T0: T10, M, beta: 222, names, seats, ids: ids('rdInf3', [0, 1, 2, 3, 4]), bodies: plan, struck: { fig: P.RF5, name: 'RF5', t: tStruck, kind: 'fold', dir: [.5, -.6] }, shafts });
    snap(T10, [['RF5', 'fear', { look: v(-20, GY + 14, 30) }], ['RF6', 'fear'], ['RF7', 'resolve'], ['RF8', 'alarm'], ['RF9', 'fury']]);
    beat(14.10, 'RF5', 'notice'); beat(14.40, 'RF5', 'surprise', { blink: false }); beat(14.47, 'RF5', 'pain', { look: null, blink: false }); beat(14.90, 'RF5', 'asleep');
    beat(14.47, 'RF6', 'alarm', { look: 'RF5' }); beat(14.75, 'RF6', 'fear'); beat(14.20, 'RF7', 'fury'); beat(14.55, 'RF7', 'shout', { blink: false }); beat(14.50, 'RF8', 'fear'); beat(14.30, 'RF9', 'resolve');
    snap(TT.peek, [['RF7', 'fear'], ['RF6', 'fear', { look: 'RF5' }]]); beat(15.57, 'RF7', 'notice', { look: v(-20, GY + 1.6, 30) }); beat(15.77, 'RF7', 'fury'); beat(15.63, 'RF6', 'resolve', { look: v(-20, GY + 1.6, 30) });
    // RF7 in the peek: crouched, then rising to look over the rim (f14-f21)
    const rf7 = L.acts.find(a => a.fig === P.RF7); const old = rf7.b.extra; rf7.b.extra = s => { const o = old ? old(s) : {}, k = s >= TT.peek ? smooth(TT.peek + 14 * F, TT.peek + 21 * F, s) : 0, c = s >= TT.peek ? 1 - k : 0;
      return { ...o, hips: [0, 0, .18 * c], lean: (o.lean ?? 0) + .25 * c - .05 * k, headPitch: (o.headPitch ?? 0) + .2 * c - .15 * k, armL: [-1.15 * k, 0] }; };
    const lens10 = t => { const k = clamp((t - T10) / 1.6), p = lensAt(M, 222, 5.2 - .3 * (t - T10)); return cam([p[0], GY + lerp(1.0, 1.25, k), p[1]], [M[0], GY + 1.35, M[1]], 42); };
    const impacts = shafts.filter(a => a.t < TT.peek).map(a => ({ t: a.t, weight: a.body ? 2 : 1, stop: 0, at: [M[0], GY + 1.5, M[1]], dir: [1, -1, 0] }));
    pieces.volleyLands = { pose: L.poseAll, cam: impactCam(t => few(lens10(t), L.figs, 8), impacts), subject: L.figs, hide: L.copies, land: L.arrows, near: { at: M, r: 9 } };
    ctx.gone.push(['rdInf3:0', T10]);
    L.poseAll(TT.peek + .2, TT.peek + .2); const c0 = frameFor(P.RF7, { size: 1.5, height: 'chest', side: 'frontLeft', fov: 30, also: [P.RF6] });
    const pk = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: TT.peek, rate: .06 });
    pieces.peek = { pose: L.poseAll, cam: t => few(pk(t), [P.RF7, P.RF6], 8), subject: [P.RF7, P.RF6], hide: L.copies, land: L.arrows, near: { at: M, r: 9 } };
  }
  { // S25
    const T25 = TT.volley2Lands, f25 = n => T25 + n * F, names = ['RF10', 'RF11', 'RF12', 'RF13', 'RF14'], seats = [[-2.5, .1], [-1.25, -.1], [0, .05], [1.25, -.15], [2.5, .1]], M = [12.0, -21.3];
    const plan = [
      { up: f25(3), beats: (Pp, up) => [{ name: 'ducks', at: f25(46), wind: up, hit: A.addPose(up, { hips: [0, 0, .3], lean: .3, spine: .1, headPitch: .2 }), anticipation: 2, strike: 3, hold: 12, settle: 6, then: A.addPose(up, { hips: [0, 0, .15], lean: .15 }) }] },
      { up: f25(9), extra: s => ({ headYaw: .5 * smooth(f25(48), f25(52), s) }) },
      { up: f25(12), extra: s => ({ headYaw: .55 * smooth(f25(30), f25(34), s) * (1 - smooth(f25(42), f25(45), s)), armL: [-.9 * smooth(f25(38), f25(41), s) * (1 - smooth(f25(46), f25(50), s)), 0] }) },
      { up: f25(0), extra: s => ({ hips: [-.25 * smooth(f25(47), f25(53), s), 0, 0] }) },
      { up: f25(6), extra: s => ({ headPitch: -.1 * smooth(f25(50), f25(53), s) }) },
    ];
    const hitT = 31.10, BOARD = (n, at) => ({ into: n, at });
    const shafts = [[38, 'RF13', [.1, .2]], [40, 'RF11', [-.2, .1]], [43, 'RF10', [.25, -.2]], [47, 'RF14', [-.1, .3]], [49, 'RF13', [-.3, -.2]], [52, 'RF11', [.2, -.3]], [55, 'RF10', [-.15, .25]], [58, 'RF14', [.3, -.1]]].map(([f, n, at]) => ({ t: f25(f), ...BOARD(n, at) }));
    shafts.push(...[[39, [10.6, -19.4]], [44, [13.1, -22.6]], [50, [11.2, -24.4]], [57, [12.9, -18.6]]].map(([f, at]) => ({ t: f25(f), into: 'snow', at })), { t: hitT, into: 'RF12', body: true });
    const L = landingSet({ T0: T25, M, beta: 218, names, seats, ids: ids('rdInf1', [0, 1, 2, 3, 4]), bodies: plan, struck: { fig: P.RF12, name: 'RF12', t: hitT, kind: 'knees', dir: [.3, .8] }, shafts });
    snap(T25, [['RF10', 'fear', { look: v(-10, GY + 16, -21) }], ['RF11', 'alarm', { look: v(-10, GY + 16, -21) }], ['RF12', 'fury'], ['RF13', 'resolve'], ['RF14', 'notice', { look: v(-10, GY + 16, -21) }]]);
    beat(31.20, 'RF10', 'alarm'); beat(31.23, 'RF11', 'fear', { look: 'RF12' }); beat(30.55, 'RF12', 'shout', { look: 'RF11', blink: false }); beat(31.13, 'RF12', 'surprise', { look: null, blink: false }); beat(31.20, 'RF12', 'pain', { blink: false }); beat(31.55, 'RF12', 'asleep');
    beat(31.20, 'RF13', 'fury'); beat(30.40, 'RF14', 'fury'); beat(31.27, 'RF14', 'shout', { blink: false });
    // the lens is up while it comes, and comes down with it (CAMERA S20): up while `up` is 1
    const hit = 31.15, lens = t => { const up = 1 - smooth(hit - .95, hit - .4, t), p = lensAt(M, 218, 5.4); const low = cam([p[0], GY + lerp(1.05, 1.4, clamp((t - T25) / 2)), p[1]], [M[0], GY + 1.3, M[1]], 40), high = { pos: low.pos.clone(), look: v(M[0] - 12, GY + 6.5, M[1] + 1), fov: 46, roll: 0 };
      const c = { pos: low.pos, look: high.look.clone().lerp(low.look, 1 - up), fov: lerp(low.fov, high.fov, up), roll: 0 }; return up > .5 ? CS.deepLens(c, high.look, 8) : few(c, L.figs, 8); };
    const impacts = shafts.map(a => ({ t: a.t, weight: a.body ? 2 : 1, stop: 0, at: [M[0], GY + 1.5, M[1]], dir: [1, -1, 0] }));
    pieces.volley2Lands = { pose: L.poseAll, cam: impactCam(lens, impacts), subject: L.figs, hide: L.copies, land: L.arrows, near: { at: M, r: 9 } };
    ctx.gone.push(['rdInf1:2', T25]);
  }

  // ================================================================== S12-S16 the champions (HORSE_RIDING act VI on full mounts)
  { const QC = mount(H.QC, P.QC), RC = mount(H.RC, P.RC), J = 19.333;
    const qKeys = trackKeys(B, 'qiChamp:0', 15.0, 22.0), rKeys = trackKeys(B, 'rdChamp:0', 15.0, 21.2);
    const QP = R.ridePath(qKeys, { horse: H.QC, groundAt, phase: .2 }), mkR = shifted(rKeys, { horse: H.RC, groundAt, phase: .7 });
    ctx.setNow(J);
    const blow = solveBlow({ atk: { m: QC, p: QP, o: { hands: 'left' } }, def: { m: RC, mk: mkR, o: () => ({ hands: 'none' }) }, on: 'board', near: J, setNow: ctx.setNow });
    const RP = blow.defPath, TC = blow.tc, cutQ = cutAt(P.QC, blow.poses, TC), guard = guardAt(TC, 22);
    const fall = R.unseat(H.RC, P.RC, RP, { at: TC, kind: 'back', side: -1, groundAt, seat: { hands: 'none', extra: guard(TC) } });
    const fell = s => { const st = RP.at(s); H.RC.pose(st); const q = fall(s); const { x, z, yaw, ...rest } = q; ctx.pose(P.RC, { x, z, yaw, phase: 0, stride: 0 }, ctx.now, rest); R.finishFall(P.RC, q); };
    const drop = dropProp(scene, P.RC.props.weapon, s => fell(s), TC + 3 * F, [fall.vel[0] * .8, fall.vel[1] * .8], GY);
    ctx.impacts.push({ t: TC, weight: 3, at: blow.point.toArray(), dir: [1, 0, 0], stop: true, name: 'the blade on the champion\'s board' });
    for (const e of fall.events) ctx.events.push(e);
    const qcCarry = s => (s < TT.champOut + 28 * F ? A.reach(P.QC, {}, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) : null);
    const poseQC = s => { H.QC.visible = true; const ex = s > TC - 20 * F ? cutQ(s) : (qcCarry(s) ?? blow.poses.carry); QC.ride(QP.at(s), { path: QP, hands: 'left', extra: ex }); };
    const poseRC = s => { H.RC.visible = true; if (s >= TC) { fell(s); drop?.(s); } else { drop?.hide?.(); RC.ride(RP.at(s), { path: RP, hands: 'none', extra: guard(s) }); } };
    const QM = R.mountMeasure(H.QC, P.QC), RM = R.mountMeasure(H.RC, P.RC); dustOf(QP, 15.9, 20.7); dustOf(RP, 17.1, 19.4);
    ctx.gone.push(['rdChamp:0', TT.champOut], ['qiChamp:0', TT.champOut]);
    // S12: beside him on his right (the sun's side), travelling
    const s12 = travelCam(t => QP.sample(t), { side: 1, dist: 2.4, height: .64 * QM.head, lookUp: .56 * QM.head, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: GY, from: TT.champOut });
    snap(TT.champOut, [['QC', 'resolve', { look: v(34, GY + 2.2, 53.8) }]]); beat(16.50, 'QC', 'fury'); beat(16.95, 'QC', 'shout', { blink: false });
    pieces.champOut = { behind: 3, pose: s => poseQC(s), cam: t => few(s12(t), [P.QC], 5), subject: [P.QC], horses: [H.QC], near: { at: null, r: 10, fig: P.QC } };
    // S13: from behind RC, the long lens, both in the middle third
    const r0 = RP.sample(TT.champsClose), XC = QP.sample(TC).x, ZQ = QP.sample(TC).z;
    const s13 = t => { const k = t - TT.champsClose, s = RP.sample(t), side = Math.sign(ZQ - s.z) || -1; return cam([r0.x + 4.5 * RM.head, GY + (1.03 - .13 * k) * RM.head, s.z + 1.48 * RM.head * side], [XC, GY + .48 * QM.head, (ZQ + s.z) / 2], lerp(21, 17.5, k)); };
    snap(TT.champsClose, [['QC', 'fury'], ['RC', 'fury', { look: 'QC' }]]); beat(17.60, 'QC', 'shout', { blink: false });
    pieces.champsClose = { behind: 2, pose: s => { poseQC(s); poseRC(s); }, cam: t => few(s13(t), [P.QC, P.RC], 5), subject: [P.QC, P.RC], horses: [H.QC, H.RC], haze: 'far' };
    // S14: his face, on his left, ahead of him, travelling (face6)
    const s14 = t => { const k = t - TT.champFace, s = RP.sample(t), f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], l = [-Math.cos(s.yaw), Math.sin(s.yaw)], D = (2.52 - .5 * k) * RM.head;
      return cam([s.x + f[0] * D * .77 + l[0] * D * .64, GY + .3 * RM.head, s.z + f[1] * D * .77 + l[1] * D * .64], [s.x, GY + .6 * RM.head, s.z], 36); };
    snap(TT.champFace, [['RC', 'fury', { look: 'QC' }]]); beat(18.60, 'RC', 'resolve', { blink: false }); beat(18.90, 'RC', 'alarm', { blink: false });
    pieces.champFace = { behind: 3, pose: s => { poseRC(s); }, cam: t => few(s14(t), [P.RC], 5), subject: [P.RC], horses: [H.RC], face: true };
    // S15: from behind QC's far shoulder at the blow (pass6)
    const s15 = t => { const s = QP.sample(t), f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], r = [Math.cos(s.yaw), -Math.sin(s.yaw)], ZR = RP.sample(TC);
      const lat = Math.sign((ZR.x - s.x) * r[0] + (ZR.z - s.z) * r[1]) || 1;
      return cam([s.x - f[0] * 1.35 * QM.head - r[0] * lat * .85 * QM.head, GY + QM.shoulders + .08, s.z - f[1] * 1.35 * QM.head - r[1] * lat * .85 * QM.head], [s.x + f[0] * .77 * QM.head + r[0] * lat * 1.0, GY + RM.chest - .1, s.z + f[1] * .77 * QM.head + r[1] * lat * 1.0], 40); };
    snap(TT.champPass, [['RC', 'alarm'], ['QC', 'shout']]); beat(19.36, 'RC', 'surprise', { blink: false }); beat(19.45, 'RC', 'pain', { look: null, blink: false });
    pieces.champPass = { behind: 3, pose: s => { poseQC(s); poseRC(s); }, cam: impactCam(t => few(s15(t), [P.QC, P.RC], 5), [{ t: TC, weight: 3, stop: 0, at: blow.point.toArray(), dir: [1, 0, 0] }]), subject: [P.RC, P.QC], horses: [H.QC, H.RC], expose: true };
    // S16: low, square to his lane on its south side, at where he lands
    const SPOT = fall.spot, s16 = t => { const k = clamp((t - TT.champFall) / 1.0), d = lerp(2.1, 1.35, smooth(fall.land, fall.rest, t)) * RM.head; return cam([SPOT[0] - .6 + .4 * k, GY + .45, SPOT[2] + d], [SPOT[0] - .6, GY + .5, SPOT[2]], 42); };
    snap(TT.champFall, [['RC', 'pain']]); beat(20.45, 'RC', 'asleep');
    pieces.champFall = { behind: 4, pose: s => { poseRC(s); }, cam: impactCam(t => few(s16(t), [P.RC], 5), fall.events.filter(e => e.kind === 'land').map(e => ({ t: e.t, weight: 2, stop: 0, at: e.at, dir: [0, -1, 0] }))), subject: [P.RC], horses: [H.RC] };
    ctx.champ = { fall, spot: SPOT, TC };
  }

  // ================================================================== S17 hammerCharge: five of the hammer at the gallop, ahead of them
  { const QR = ['QR1', 'QR2', 'QR3', 'QR4', 'QR5'].map(n => P[n]), riders = [4, 3, 2, 1, 0].map((i, k) => ({ id: `qiCav2:${i}`, fig: QR[k], horse: H[QR[k].name] }));
    const paths = riders.map((r, k) => trackPath(B, r.id, 19.6, 23.0, { horse: r.horse, groundAt, phase: [.1, .45, .8, .27, .62][k] })), mounts = riders.map(r => mount(r.horse, r.fig));
    paths.forEach(p => dustOf(p, 20.6, 21.7)); const QM = R.mountMeasure(H.QR1, P.QR1), raise = A.reach(P.QR5, {}, { side: 'R', toward: [.3, .05, 1], extend: 1, blade: 'arm' }), carry = A.reach(P.QR5, {}, { side: 'R', toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] });
    const pose = s => riders.forEach((r, k) => { r.horse.visible = true; const ex = k === 4 ? A.blendPose(carry, raise, smooth(TT.hammerCharge + 12 * F, TT.hammerCharge + 18 * F, s), r.fig) : k === 2 ? { ...carry, lean: .1 } : k === 1 ? { lean: .3, headPitch: .15 } : { headYaw: k === 3 ? -.5 * smooth(TT.hammerCharge + 4 * F, TT.hammerCharge + 8 * F, s) * (1 - smooth(TT.hammerCharge + 10 * F, TT.hammerCharge + 14 * F, s)) : 0 };
      mounts[k].ride(paths[k].at(s), { path: paths[k], hands: k === 4 || k === 2 ? 'left' : 'reins', extra: ex }); });
    const lead = paths[0]; // (QR1 rides the south end: qiCav2:4)
    const lens = t => { const k = t - TT.hammerCharge, s = lead.sample(t), f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], r = [Math.cos(s.yaw), -Math.sin(s.yaw)], d = (3.3 - .35 * k) * QM.head;
      const p = [s.x + f[0] * d + r[0] * .22 * QM.head * 4, s.z + f[1] * d + r[1] * .22 * QM.head * 4], look = [s.x - f[0] * 1.0 * QM.head - r[0] * 2.5, s.z - f[1] * 1.0 * QM.head - r[1] * 2.5]; return cam([p[0], GY + .23 * QM.head * 2, p[1]], [look[0], GY + .48 * QM.head, look[1]], 46); };
    snap(TT.hammerCharge, [['QR5', 'fury'], ['QR4', 'fury'], ['QR3', 'resolve'], ['QR2', 'notice'], ['QR1', 'fury']]); beat(21.07, 'QR5', 'shout', { blink: false }); beat(21.20, 'QR3', 'shout', { blink: false }); beat(21.00, 'QR2', 'fury');
    pieces.hammerCharge = { behind: 1, pose, cam: t => few(lens(t), QR, 8), subject: QR, horses: riders.map(r => r.horse), hide: riders.map(r => r.id) };
  }
  // ================================================================== S18 cavClose (big view)
  { const wide = CS.turningWide({ at: TT.cavClose, len: 1.3, centre: [2.7, GY, 53.9], az: [-30, -13], r: [80, 74], h: [31, 27], drift: [0, -5], fov: 42, roll: [-2, 1.5] });
    pieces.cavClose = { pose: () => {}, cam: t => CS.deepLens(wide(t), v(8.7, GY + 1, 67.9), 9), big: true, subject: [] }; }

  // ================================================================== S19 cavClash: three lanes through C, a horse's knee beside lane A (HORSE_RIDING act VII)
  { const C = [9, 68], QB = 112, RBr = 292, VQ = 13.8, VR = 11.5;
    const QR1 = mount(H.QR1, P.QR1), QR2 = mount(H.QR2, P.QR2), QR3 = mount(H.QR3, P.QR3), RR1 = mount(H.RR1, P.RR1), RR2 = mount(H.RR2, P.RR2);
    const lp = R.passLane(H.QR1, H.RR1, { riderA: P.QR1, riderB: P.RR1 });
    // (Qi heading 112: its right is toward 202; the raiders ride the same lanes the other way)
    // (lateral places along the Qi riders' right, south +, nearest the lens first: RR1 at lp*1.1, QR1 at 0 (pair A); RR2, QR2 north of them (pair B); QR3 beyond (lane C))
    const qKeys = (X, tc) => straightKeys(C, tc, QB, VQ, { lane: X, before: 1.6, after: 1.8 }), rKeys = (X, tc) => straightKeys(C, tc, RBr, VR, { lane: -X, before: 1.6, after: 1.8 });
    const XA = [0, lp * 1.1], XB = [-(lp + .25), -(2 * lp + .25)], XC = -(2 * lp + 2.4);
    const TA = 23.20, TB = 23.567;
    const pQ1 = R.ridePath(qKeys(XA[0], TA), { horse: H.QR1, groundAt, phase: .2 }), mkR1 = shifted(rKeys(XA[1], TA), { horse: H.RR1, groundAt, phase: .6 });
    const bA = solveBlow({ atk: { m: QR1, p: pQ1, o: { hands: 'left' } }, def: { m: RR1, mk: mkR1, o: () => ({ hands: 'reins' }) }, on: 'body', near: TA, setNow: ctx.setNow });
    const pR2 = R.ridePath(rKeys(XB[0], TB), { horse: H.RR2, groundAt, phase: .35 }), mkQ2 = shifted(qKeys(XB[1], TB), { horse: H.QR2, groundAt, phase: .75 });
    const bB = solveBlow({ atk: { m: RR2, p: pR2, o: { hands: 'left' } }, def: { m: QR2, mk: mkQ2, o: () => ({ hands: 'left' }) }, on: 'body', near: TB, setNow: ctx.setNow });
    const pQ3 = R.ridePath(qKeys(XC, 23.75), { horse: H.QR3, groundAt, phase: .5 });
    const fA = R.unseat(H.RR1, P.RR1, bA.defPath, { at: bA.tc, kind: 'side', side: 1, groundAt }), fB = R.unseat(H.QR2, P.QR2, bB.defPath, { at: bB.tc, kind: 'side', side: -1, groundAt });
    const cutA = cutAt(P.QR1, bA.poses, bA.tc), cutB = cutAt(P.RR2, bB.poses, bB.tc);
    const faller = (m, p, fall, seat) => s => { m.horse.visible = true; if (s < fall.at) { m.ride(p.at(s), { path: p, ...seat }); return; } m.horse.pose(p.at(s)); const q = fall(s), { x, z, yaw, ...rest } = q; ctx.pose(m.rider, { x, z, yaw, phase: 0, stride: 0 }, ctx.now, rest); R.finishFall(m.rider, q); };
    const fRR1 = faller(RR1, bA.defPath, fA, { hands: 'reins' }), fQR2 = faller(QR2, bB.defPath, fB, { hands: 'left' });
    const sword3 = A.reach(P.QR3, {}, { side: 'R', toward: [.25, 0, 1], extend: 1, blade: 'arm' });
    const pose = s => { H.QR1.visible = H.RR2.visible = H.QR3.visible = true; QR1.ride(pQ1.at(s), { path: pQ1, hands: 'left', extra: cutA(s) }); fRR1(s); RR2.ride(pR2.at(s), { path: pR2, hands: 'left', extra: cutB(s) }); fQR2(s); QR3.ride(pQ3.at(s), { path: pQ3, hands: 'left', extra: sword3 }); };
    for (const e of [...fA.events, ...fB.events]) ctx.events.push(e); for (const p of [pQ1, bA.defPath, pR2, bB.defPath, pQ3]) dustOf(p, 22.85, 24.45);
    const imp = [{ t: bA.tc, weight: 3, stop: 0, at: bA.point.toArray(), dir: [1, 0, 0] }, { t: bB.tc, weight: 3, stop: 0, at: bB.point.toArray(), dir: [-1, 0, 0] }];
    ctx.impacts.push({ ...imp[0], stop: true, name: 'the first cut of the pass' });
    const QM = R.mountMeasure(H.QR1, P.QR1), tallest = Math.max(QM.head, R.mountMeasure(H.RR1, P.RR1).head), top = H.QR1.measure.top;
    const f = [Math.sin(QB * D2R), -Math.cos(QB * D2R)], r = [-f[1], f[0]], d0 = 1.52 * QM.head + 1.2;
    const P0 = [C[0] + r[0] * (XA[1] + d0), C[1] + r[1] * (XA[1] + d0)], fov = 2 * Math.atan(tallest * 1.35 / 2 / (d0 + XA[1] + 2)) / D2R;
    const lens = t => { const k = t - TT.cavClash; return cam([P0[0] + f[0] * .3 * k, GY + .28 * top, P0[1] + f[1] * .3 * k], [C[0] - r[0] * 1.5, GY + .45 * tallest, C[1] - r[1] * 1.5], Math.max(40, fov)); };
    snap(TT.cavClash, [['QR1', 'fury'], ['RR1', 'fury', { look: 'QR1' }], ['RR2', 'fury'], ['QR2', 'resolve'], ['QR3', 'shout']]);
    beat(23.10, 'QR1', 'shout', { blink: false }); beat(23.40, 'QR1', 'fury'); beat(bA.tc + .03, 'RR1', 'surprise', { look: null, blink: false }); beat(bA.tc + .1, 'RR1', 'pain', { blink: false });
    beat(23.47, 'RR2', 'shout', { blink: false }); beat(23.45, 'QR2', 'alarm', { blink: false }); beat(bB.tc + .03, 'QR2', 'pain', { blink: false });
    const figs = [P.QR1, P.RR1, P.RR2, P.QR2, P.QR3];
    pieces.cavClash = { behind: 6, pose, cam: impactCam(t => few(lens(t), figs, 10), imp), subject: figs, horses: [H.QR1, H.RR1, H.RR2, H.QR2, H.QR3], hide: ['qiCav1:1', 'qiCav1:2', 'qiCav1:6', 'rdCav:2', 'rdCav:10'], near: { at: C, r: 10 } };
    ctx.clash = { bA, bB };
  }

  // ================================================================== S20-S23 the chase: the horse-archers on the flank of the breaking raider horse (HORSE_RIDING act IV)
  { const HA = ['HA1', 'HA2', 'HA3'].map(n => P[n]), MHA = HA.map(f => mount(H[f.name], f)), ids3 = ['qiChase:1', 'qiChase:0', 'qiChase:2'];
    const pHA = ids3.map((id, k) => trackPath(B, id, 23.6, 28.4, { horse: H[HA[k].name], groundAt, phase: [.2, .55, .85][k] }));
    const RVm = mount(H.RV, P.RV), RR3m = mount(H.RR3, P.RR3), pRV = trackPath(B, 'rdCav:8', 24.0, 28.4, { horse: H.RV, groundAt, phase: .4 }), pRR3 = trackPath(B, 'rdCav:7', 24.0, 28.4, { horse: H.RR3, groundAt, phase: .1 });
    const CANT = 46 * D2R, KH = AR.createArcher(P.HA1, { hand: 'L', root: scene, cant: CANT, pose: q => MHA[0].put(q) }), KH2 = AR.createArcher(P.HA2, { hand: 'L', root: scene, cant: CANT, pose: q => MHA[1].put(q) });
    const REL = AR.releaseAt(25.867), HIT = 26.267;
    const steadyAt = s => smooth(REL - 26 * F, REL - 16 * F, s) * (1 - smooth(REL + 4 * F, REL + 14 * F, s));
    const haBody = s => { const st = pHA[0].at(s); H.HA1.pose(st); return MHA[0].keys(st, { hands: 'none', steady: steadyAt(s), path: pHA[0], extra: { twist: .5 } }); };
    let fallRV = null;
    const rvAt = s => { H.RV.visible = true; if (fallRV && s >= fallRV.at) { H.RV.pose(pRV.at(s)); const q = fallRV(s), { x, z, yaw, ...rest } = q; ctx.pose(P.RV, { x, z, yaw, phase: 0, stride: 0 }, ctx.now, rest); R.finishFall(P.RV, q); return; }
      const look = smooth(TT.chaseHit, TT.chaseHit + 4 * F, s); RVm.ride(pRV.at(s), { path: pRV, hands: 'left', extra: { twist: .55 * look, headYaw: .9 * look } }); };
    const depthOf = f => f.spec?.torso?.size?.[2] ?? .3;
    const seq = KH.shots([{ release: REL, speed: R.looseSpeed(pHA[0].at(REL), [pHA[0].sample(REL).x, GY + 2.6, pHA[0].sample(REL).z], [pRV.sample(HIT).x, GY + 2, pRV.sample(HIT).z], 52), time: HIT - REL,
      target: s => (rvAt(s), P.RV.chest.localToWorld(v(.03, .3, -depthOf(P.RV) / 2 - .03))), stick: { ...AR.bodyBox(P.RV, 'chest', { armour: .03 }), poseAt: s => rvAt(s), sink: .1 }, bodyAt: haBody, sink: .14, beats: { take: false, set: 6, hold: 6 }, name: 'the shot from the saddle' }]);
    const seq2 = KH2.shots([{ release: 30, target: [60, GY + 1, 130], beats: { take: false, set: 6, hold: 40 }, bodyAt: s => { const st = pHA[1].at(s); H.HA2.pose(st); return MHA[1].keys(st, { hands: 'none', steady: .6, path: pHA[1], extra: { twist: .45 } }); }, name: 'HA2 at the half draw', unseen: true }]);
    AR.solveShots([seq, seq2]);
    const TH = Math.round((seq.list[0].flight.hit + F * .49) * 30) / 30;
    rvAt(TH); fallRV = R.unseat(H.RV, P.RV, pRV, { at: TH, kind: 'side', side: -1, groundAt, seat: { hands: 'left' } });
    for (const e of fallRV.events) ctx.events.push(e); for (const p of [...pHA, pRV, pRR3]) dustOf(p, 24.35, 28.0);
    const dropRV = dropProp(scene, P.RV.props.weapon, s => rvAt(s), TH + 2 * F, [fallRV.vel[0] * .7, fallRV.vel[1] * .7], GY);
    ctx.impacts.push({ t: TH, weight: 3, stop: true, at: [pRV.sample(TH).x, GY + 2, pRV.sample(TH).z], dir: [1, 0, 0], name: 'the arrow into the rider' });
    const BOW = { armL: [.42, -.6], elbowL: 1.0 }, carrier = (k, m, p, s, K) => { const st = p.at(s); m.horse.pose(st); const q = m.keys(st, { hands: 'knot', path: p }); K.carry({ ...q, ...BOW }); R.finishSeat(m.horse, m.rider, q); };
    const pose3 = (s, { draw = false } = {}) => { for (const f of HA) H[f.name].visible = true;
      if (draw) seq.at(s, haBody(s)); else { seq.arrowsAt(s); carrier(0, MHA[0], pHA[0], s, KH); }
      if (draw) seq2.at(s, (() => { const st = pHA[1].at(s); H.HA2.pose(st); return MHA[1].keys(st, { hands: 'none', steady: .6, path: pHA[1], extra: { twist: .45 } }); })()); else carrier(1, MHA[1], pHA[1], s, KH2);
      const point = smooth(TT.raiderBreak + 8 * F, TT.raiderBreak + 12 * F, s) * (1 - smooth(TT.raiderBreak + 20 * F, TT.chaseDraw, s));
      MHA[2].ride(pHA[2].at(s), { path: pHA[2], hands: 'left', extra: point > 0 ? A.reach(P.HA3, {}, { side: 'R', toward: [-.3, .15, 1], extend: point, blade: null }) : {} }); };
    const QM = R.mountMeasure(H.HA1, P.HA1), RM = R.mountMeasure(H.RV, P.RV), Lb = H.HA1.measure.length;
    // S20: ahead of HA1 on his right (away from the raiders)
    const s20 = t => { const k = t - TT.raiderBreak, s = pHA[0].sample(t), f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], r = [Math.cos(s.yaw), -Math.sin(s.yaw)], a = (3.94 - .37 * k) * Lb;
      return cam([s.x + f[0] * a + r[0] * .54 * Lb * 2.2, GY + QM.top * .45, s.z + f[1] * a + r[1] * .54 * Lb * 2.2], [s.x - f[0] * 1.04 * Lb, GY + .52 * QM.head, s.z - f[1] * 1.04 * Lb], 44); };
    snap(TT.raiderBreak, [['HA1', 'resolve'], ['HA2', 'notice', { look: v(22, GY + 2, 90) }], ['HA3', 'fury']]); beat(24.87, 'HA1', 'fury', { look: 'RV' }); beat(24.80, 'HA2', 'fury'); beat(24.67, 'HA3', 'shout', { blink: false });
    pieces.raiderBreak = { behind: 3, pose: s => pose3(s), cam: t => few(s20(t), HA, 8), subject: HA, horses: HA.map(f => H[f.name]), hide: ids3, near: { r: 8, fig: P.HA1 } };
    // S21: the draw over the gallop, beside him on his bow side
    const s21 = travelCam(t => pHA[0].sample(t), { side: -1, dist: .9, height: QM.eyes - .35, lookUp: QM.eyes - .3, fov: 36, ahead: 4.8, aim: 1, gain: 0, ground: GY, from: TT.chaseDraw });
    snap(TT.chaseDraw, [['HA1', 'fury', { look: 'RV', blink: false }], ['HA2', 'fury']]); beat(25.93, 'HA1', 'notice', { blink: false });
    pieces.chaseDraw = { behind: 3, pose: s => pose3(s, { draw: true }), cam: t => few(s21(t), [P.HA1, P.HA2], 8), subject: [P.HA1, P.HA2], horses: HA.map(f => H[f.name]), hide: ids3, face: true };
    // S22: the raider shot from his saddle, beside him on the side the arrow comes from
    const s22 = impactCam(travelCam(t => pRV.sample(t), { side: 1, dist: 1.23 * RM.head + .8, height: RM.chest - .65, lookUp: RM.chest - .25, fov: 40, ahead: 1.48 * RM.head, aim: 1, ground: GY, from: TT.chaseHit }), [{ t: TH, weight: 3, stop: 0, at: [0, 0, 0], dir: [1, 0, 0] }]);
    const rr3 = s => { H.RR3.visible = true; RR3m.ride(pRR3.at(s), { path: pRR3, hands: 'reins', extra: R.duckKeys(smooth(TT.chaseHit + 8 * F, TT.chaseHit + 14 * F, s), -1) }); };
    snap(TT.chaseHit, [['RV', 'fear', { look: 'HA1' }], ['RR3', 'fear']]); beat(TH + .03, 'RV', 'surprise', { look: null, blink: false }); beat(TH + .1, 'RV', 'pain', { blink: false }); beat(26.40, 'RR3', 'alarm', { look: 'RV' });
    pieces.chaseHit = { behind: 3, pose: s => { rvAt(s); dropRV?.(s); rr3(s); seq.arrowsAt(s); }, cam: t => few(s22(t), [P.RV, P.RR3], 8), subject: [P.RV, P.RR3], horses: [H.RV, H.RR3], hide: ['rdCav:8', 'rdCav:7'] };
    // S23: low, from the south, where he lies
    const SP = fallRV.spot, s23 = t => { const k = t - TT.chaseDown; return cam([SP[0] + .16 * k * 3 - .9, GY + .8, SP[2] + 4.2], [SP[0], GY + .35, SP[2]], 40); };
    snap(TT.chaseDown, [['RV', 'pain']]); beat(27.45, 'RV', 'asleep');
    pieces.chaseDown = { behind: 4, pose: s => { rvAt(s); dropRV?.(s); seq.arrowsAt(s); pose3(s); }, cam: t => few(s23(t), [P.RV], 8), subject: [P.RV], horses: [H.RV, ...HA.map(f => H[f.name])], hide: ['rdCav:8', ...ids3] };
    ctx.gone.push(['rdCav:8', TT.chaseHit]);
    ctx.chase = { seq, TH };
  }
  return { pieces, haldorAt, HP, MH };
}
