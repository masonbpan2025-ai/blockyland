// Acts III and IV of the Opus build of The Hammer and Anvil (ANNOTATED_STORY.md section 4, S24-S46; S24 and S25 are built
// with the archers and the landings in hammerAnvilOpusActs12.js). The single fights are the sword-fight test's own acts by
// its own moves (swordFightMoves.createMoves: one call a pair, solved at the test's origin and put on the field, its lenses
// moved with it); the hammer on the backs of the foot is HORSE_RIDING act VIII on full mounts.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as SF from '../cineSwordFight.js';
import * as CS from '../cineCrowdShots.js';
import { route } from '../cineGait.js';
import { frameFor, pushIn, travelCam, impactCam, whipIn, whipSmear, fightWhip } from '../cineCamera.js';
import { createMoves as swordMoves } from './swordFightMoves.js';
import { T as ST } from './swordFightStory.js';
import { v, F, D2R, clamp, lerp, ease, smooth, yawOfBearing, lensAt, markOf, headOf, few, cam, stander, runner, trackPath, cutPoses, cutAt, dropProp } from './hammerAnvilOpusKit.js';

const ids = (u, list) => list.map(i => `${u}:${i}`);

export function createActs34(ctx) {
  const { GY, B, F: P, H, T: TT, E, beat, scene } = ctx, groundAt = () => GY, pieces = {};
  const mount = (horse, rider) => R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; ctx.pose(rider, { x, z, yaw, phase: 0, stride: 0 }, ctx.now, rest); });
  const dustOf = (p, a, b) => { try { ctx.events.push(...R.dustEvents(p, { from: a, to: b, amount: .9 })); } catch { /* a path outside its span */ } };
  const snap = (t, list) => { for (const [who, emotion, o] of list) beat(t, who, emotion, { snap: true, ...(o ?? {}) }); };
  const WEST = yawOfBearing(270);

  // ================================================================== S26 footCharge (big view)
  { const wide = CS.turningWide({ at: TT.footCharge, len: 1.5, centre: [-1, GY, -2], az: [-9, 7], r: [84, 78], h: [30, 27], drift: [0, -5], fov: 40, roll: [-2, 2] });
    pieces.footCharge = { pose: () => {}, cam: t => CS.deepLens(wide(t), v(-1, GY + 1, 0), 9), big: true, subject: [] }; }

  // ================================================================== the single fights (S27-S38): five pairs, each the sword-fight test's own act
  const PAIRS = [
    { k: 1, act: 'duel', at: [-0.76, 46.9], q: P.D1q, r: P.D1r, key: TT.f1a, test: ST.duel + 80 * F },
    { k: 2, act: 'shield', at: [10.06, 40.04], q: P.D2q, r: P.D2r, key: TT.f2a, test: ST.shield + 32 * F },
    { k: 3, act: 'down', at: [4.72, 42.46], q: P.D3q, r: P.D3r, key: TT.f3b, test: ST.down + 65 * F },
    { k: 4, act: 'duel', at: [-7, 46.77], q: P.D4q, r: P.D4r, key: TT.f1a - 1.3, test: ST.duel + 80 * F },
    { k: 5, act: 'oneShot', at: [6.76, 38.39], q: P.D5q, r: P.D5r, key: null, test: null },
  ];
  for (const p of PAIRS) {
    p.group = new T.Group(); p.group.name = `pair D${p.k}`; scene.add(p.group);
    p.MV = swordMoves({ balin: p.q, raider: p.r }, { GY, pose: (fig, w, t, q) => ctx.pose(fig, w, t, q) });
    if (p.act === 'oneShot') { p.key = TT.f2c; p.test = p.MV.times.T_BLOW; }
    p.off = p.test - p.key;                                         // the test's film clock = the film's + off
    p.group.add(p.q, p.r); p.group.position.set(p.at[0], 0, p.at[1]); p.group.updateMatrixWorld(true);
    p.shield = tt => { if (p.q.props.shield) p.q.props.shield.visible = p.MV.shieldUp(tt); };
    p.drop = p.MV.drops?.[0] ? (() => { const d = p.MV.drops[0]; let fn = null; return tt => { const s = p.MV.warp(tt); if (s < d.at) { fn?.hide?.(); return; } fn ??= dropProp(p.group, d.fig.props.weapon, ss => p.MV.direct[p.act](p.MV.warp.film(ss)), d.at, [d.dir[0] * .6, d.dir[1] * .6], GY); fn(s); }; })() : null;
    for (const e of p.MV.events ?? []) if (e.kind === 'land' || e.kind === 'skid') ctx.events.push({ ...e, at: [e.at[0] + p.at[0], e.at[1], e.at[2] + p.at[1]], t: e.t - p.off });
  }
  ctx.pairs = PAIRS;
  /** Each pair as its act stands at film time t (its own clock), the board shown where the test shows it, and what leaves a hand. */
  const posePairs = (t, only = null) => { for (const p of PAIRS) { if (only && !only.includes(p.k)) continue; const tt = t + p.off; const lo = { duel: ST.duel, shield: ST.shield, oneShot: ST.oneShot, down: ST.down }[p.act], hi = { duel: ST.shield, shield: ST.oneShot, oneShot: ST.down, down: ST.end }[p.act];
    p.MV.direct[p.act](clamp(tt, lo, hi - .001)); p.shield(tt); p.drop?.(tt); } };
  /** A lens of the test, moved to the pair's place and turned `turn` degrees round the pair's middle. */
  const camOf = (p, id, turn = 0) => t => { const c = p.MV.cams[id](t + p.off, 0), o = v(p.at[0], 0, p.at[1]);
    let pos = c.pos.clone().add(o), look = c.look.clone().add(o); if (turn) { const d = pos.clone().sub(look); d.applyAxisAngle(v(0, 1, 0), turn * D2R); pos = look.clone().add(d); }
    const { lens: _l, ...rest } = c; return CS.fewSharp({ ...rest, pos, look }, [headOf(p.q), headOf(p.r)], { behind: 4, soft: .9, share: .18, min: .22 }); };
  const [D1, D2, D3, D4, D5] = PAIRS;
  ctx.gone.push(...[0, 1, 2, 3, 4].flatMap(k => [[`qiSkirm:${k}`, TT.footMeet], [`rdSkirm:${k}`, TT.footMeet]]));
  // faces: the sword test's beats for each act, on each pair's clock
  { const TM = p => p.MV.times, q = p => p.q.name, r = p => p.r.name, at = (p, t) => t - p.off;
    for (const p of [D1, D4]) { const M = TM(p); snap(TT.footMeet, [[q(p), 'fury', { look: r(p) }], [r(p), p === D4 ? 'contempt' : 'fury', { look: q(p) }]]);
      beat(at(p, M.T_A1 - .12), r(p), 'shout', { blink: false }); beat(at(p, M.T_A2 - .08), q(p), 'shout', { blink: false }); beat(at(p, M.T_A3 + .15), q(p), 'fury', { blink: false }); beat(at(p, M.T_A3 + .2), r(p), 'fury', { blink: false });
      beat(at(p, M.T_OVER - .2), r(p), 'shout', { blink: false }); beat(at(p, M.T_OVER), q(p), 'pain', { blink: false }); beat(at(p, M.T_OVER + .18), q(p), 'fury', { blink: false }); }
    { const p = D2, M = TM(p); snap(TT.footMeet, [[q(p), 'resolve', { look: r(p) }], [r(p), 'fury', { look: q(p) }]]);
      beat(at(p, M.T_BLOCK - .15), r(p), 'shout', { blink: false }); beat(at(p, M.T_BLOCK), q(p), 'fury', { blink: false }); beat(at(p, M.T_LEAN - .15), q(p), 'shout', { blink: false }); beat(at(p, M.T_LEAN - .05), r(p), 'alarm', { blink: false });
      beat(at(p, M.T_SWEEP - .12), r(p), 'shout', { blink: false }); beat(at(p, M.T_SWEEP), q(p), 'fury', { blink: false }); beat(at(p, M.T_BASH - .12), q(p), 'shout', { blink: false }); beat(at(p, M.T_BASH), r(p), 'alarm', { blink: false });
      beat(at(p, M.T_KICK), r(p), 'pain', { look: null, blink: false }); beat(at(p, M.T_KICK + .5), q(p), 'resolve'); }
    { const p = D3, M = TM(p); snap(TT.footMeet, [[q(p), 'resolve', { look: r(p) }], [r(p), 'fury', { look: q(p) }]]);
      beat(at(p, M.T_DUCK - .3), r(p), 'shout', { blink: false }); beat(at(p, M.T_DUCK - .1), q(p), 'alarm', { blink: false }); beat(at(p, M.T_CUT - .15), q(p), 'shout', { blink: false });
      beat(at(p, M.T_CUT), r(p), 'surprise', { look: null, blink: false }); beat(TT.turner - .3, r(p), 'pain', { blink: false }); }
    { const p = D5, M = TM(p); snap(TT.footMeet, [[q(p), 'resolve', { look: r(p) }], [r(p), 'fury', { look: q(p) }]]); beat(at(p, M.T_TK), r(p), 'shout', { blink: false }); beat(at(p, M.T_BLOW - .1), q(p), 'fear', { blink: false }); beat(at(p, M.T_BREAK ?? M.T_BLOW), q(p), 'pain', { blink: false }); } }

  // ---- S27 footMeet: two pairs run at each other on the snow and check; D3q crosses the lens
  { const T27 = TT.footMeet, WHO = A.groupRun(5, 47), arrive = [T27 + 12 * F, T27 + 11 * F, T27 + 13 * F, T27 + 10 * F];
    const run4 = [[D1, 'q'], [D1, 'r'], [D4, 'q'], [D4, 'r']].map(([p, side], n) => { const fig = p[side]; const tt = arrive[n] + p.off, mk = side === 'q' ? p.MV.marks.whereA(tt) : p.MV.marks.whereB(tt), x = mk.x + p.at[0], z = mk.z + p.at[1], dir = side === 'q' ? 1 : -1, V = side === 'q' ? 5.8 : 5.6;
      // (the route ends on his duel's mark in the pair's own group: its keys are in the pair's frame)
      return { p, fig, side, arrive: arrive[n], go: runner(ctx, fig, [[arrive[n] - 3, mk.x - dir * V * 3, mk.z], [arrive[n] - .3, mk.x - dir * V * .3, mk.z], [arrive[n], mk.x, mk.z], [arrive[n] + .5, mk.x + dir * .2, mk.z]], { carry: side === 'q' ? 'shield' : 'weapon', who: WHO[n], weight: 1 }) }; });
    const cross = route([[32.4, -11.0, 50.6], [34.0, -1.8, 51.9]], { leg: P.D3q });
    const pose = (s, t) => { posePairs(t, [2, 3, 5]); for (const r of run4) { if (t < r.arrive) { if (r.side === 'q' && r.fig.props.shield) r.fig.props.shield.visible = false; r.go(t, t); } else posePairs(t, [r.p.k]); }
      { const w = cross(t); ctx.pose(P.D3q, { ...w, x: w.x - D3.at[0], z: w.z - D3.at[1] }, t, { ...A.runStyle(w, { carry: 'shield', who: WHO[4], weight: 1 }), keepIn: true }); } };
    const lens = t => { const k = clamp((t - T27) / .8); return cam([-4.5 + .45 * (t - T27), GY + lerp(.6, 1.1, k), 52.8], [-1.2, GY + 1.2, 46.4], lerp(46, 40, k)); };
    const lensF = t => few(lens(t), [D1.q, D1.r, D4.q, D4.r, P.D3q], 12);
    snap(T27, [['D3q', 'fury']]); beat(33.33, 'D1q', 'shout', { blink: false }); beat(33.42, 'D4q', 'shout', { blink: false }); beat(33.40, 'D1r', 'shout', { blink: false }); beat(33.50, 'D4r', 'fury');
    pieces.footMeet = { pose, cam: Object.assign(lensF, {}), subject: [D1.q, D1.r, D4.q, D4.r], smear: whipSmear(lens, { from: 33.67, to: 33.90 }) };
  }
  // ---- S28-S38: one fight at a time, by the test's own lenses
  const FIGHTS = [
    ['circle', D1, 'circle', -35], ['f1a', D1, 'clashA', 0], ['f1b', D1, 'clashB', -15], ['f2a', D2, 'block', 28, 28], ['f2b', D2, 'lean', 0], ['f2c', D2, 'sweep', 25], ['f2d', D2, 'bash', 0], ['f2e', D2, 'kick', 34],
    ['f3a', D3, 'duck5', 0, -28], ['f3b', D3, 'cut5', 0], ['f3c', D3, 'slow5', 0],
  ];
  for (const [id, p, name, turn, whip] of FIGHTS) {
    const base = camOf(p, name, turn), c = whip ? fightWhip(base, { at: TT[id], pan: whip }) : base;
    pieces[id] = { pose: (s, t) => posePairs(t), cam: c, subject: [p.q, p.r], fight: true, ...(whip ? { smear: whipSmear(c) } : {}), duel: p };
  }

  // ================================================================== Act IV
  // ---- S39 turner: five of the rear rank; one turns, the others after him
  const RR = ['RF4', 'RF1', 'TURNER', 'RF2', 'RF3'].map(n => P[n]), REAR = ids('rdInf3', [60, 61, 62, 63, 64]), M39 = [8.7, 28.0], mk39 = markOf(M39, 135), SEAT39 = [[-2.5, 0], [-1.25, .1], [0, -.15], [1.2, .1], [2.4, -.05]];
  const FIGHT = yawOfBearing(285), RIDERS = yawOfBearing(135), T39 = TT.turner, f39 = n => T39 + n * F;
  const turnAt = [6, 22, 18, 28, null];   // TURNER's eyes at f6; RF2 head f12 half round f22; RF3 head f18 round f34; RF1 head f28; RF4 never
  const rear = RR.map((fig, k) => { const name = fig.name, Pp = A.posesFor(fig), push = A.addPose(Pp.shieldBrace, { lean: .2, hips: [0, 0, .06] }), mk = mk39(...SEAT39[k]);
    const turn = name === 'TURNER' ? { at: f39(10), turn: 1, strike: 6 } : name === 'RF2' ? { at: f39(18), turn: .45, strike: 8 } : name === 'RF3' ? { at: f39(26), turn: 1, strike: 8 } : null;
    const yawAt = s => FIGHT + (turn ? (RIDERS - FIGHT + (RIDERS - FIGHT > Math.PI ? -2 * Math.PI : RIDERS - FIGHT < -Math.PI ? 2 * Math.PI : 0)) * turn.turn * smooth(turn.at - 3 * F, turn.at + turn.strike * F, s) : 0);
    const fn = A.act(fig, { base: A.idle(80 + k, { base: k === 4 ? Pp.heroStand : push, kinds: ['shiftFoot', 'adjust'], carry: { L: 'board', R: 'rest' }, energy: 1.2 }), beats: [] });
    const head = s => { const h = name === 'TURNER' ? smooth(f39(6), f39(9), s) * (1 - smooth(f39(10), f39(16), s)) * 1.1 : name === 'RF2' ? .8 * smooth(f39(12), f39(15), s) * (1 - smooth(f39(18), f39(26), s)) : name === 'RF3' ? -.9 * smooth(f39(18), f39(21), s) * (1 - smooth(f39(26), f39(34), s)) : name === 'RF1' ? .8 * smooth(f39(28), f39(31), s) : 0; return h; };
    return { fig, name, mk, yawAt, at: (s, t, more = {}) => { const r = A.resolve(fig, { x: mk[0], z: mk[1], yaw: yawAt(s), y: GY }, A.addPose(fn(s), { headYaw: head(s), ...(name === 'RF4' ? { headPitch: -.1 } : {}), ...more })); ctx.pose(fig, r, t, r.q); return r; } }; });
  { snap(T39, [['TURNER', 'resolve'], ['RF2', 'fury'], ['RF3', 'notice'], ['RF1', 'fury'], ['RF4', 'shout']]);
    const RIDE = v(25, GY + 2.5, 45); beat(40.60, 'TURNER', 'notice', { look: RIDE, blink: false }); beat(40.80, 'TURNER', 'alarm', { blink: false }); beat(41.20, 'TURNER', 'fear');
    beat(41.00, 'RF2', 'alarm', { look: RIDE }); beat(41.27, 'RF2', 'shout', { look: 'RF1', blink: false }); beat(41.13, 'RF3', 'surprise', { look: RIDE, blink: false }); beat(41.40, 'RF3', 'resolve'); beat(41.47, 'RF1', 'fear', { look: RIDE });
    const lens = t => { const k = clamp((t - T39) / 1.2), p = lensAt(M39, 135, lerp(5.2, 4.7, k)); return cam([p[0], GY + 1.62, p[1]], [M39[0], GY + 1.55, M39[1]], 36); };
    const hide = [...REAR, ...ids('rdInf3', [48, 49, 50, 51, 52, 53, 36, 37, 38, 39, 40, 41])];
    pieces.turner = { pose: (s, t) => rear.forEach(r => r.at(s, t)), cam: t => few(lens(t), RR, 6), subject: RR, hide };
  }
  // ---- S40 wheel (big view): over the hammer from behind, gaining
  { const units = ['qiCav1', 'qiCav2'], live = B.men.filter(m => units.includes(m.unit));
    const massAt = t => { let x = 0, z = 0, vx = 0, vz = 0, n = 0; for (const m of live) { const h = B.horseOf(m.idx, t); if (!h.ridden) continue; const h2 = B.horseOf(m.idx, t + .2); x += h.x; z += h.z; vx += h2.x - h.x; vz += h2.z - h.z; n++; } const L = Math.hypot(vx, vz) || 1; return { x: x / n, z: z / n, dir: [vx / L, vz / L] }; };
    const sm = t => { const a = massAt(t - .25), b = massAt(t), c = massAt(t + .25); const d = [a.dir[0] + b.dir[0] + c.dir[0], a.dir[1] + b.dir[1] + c.dir[1]], L = Math.hypot(...d) || 1; return { x: (a.x + b.x + c.x) / 3, z: (a.z + b.z + c.z) / 3, dir: [d[0] / L, d[1] / L] }; };
    const over = CS.overTheMass(sm, { at: TT.wheel, len: 2.6, back: [24, 12], up: [18, 15], side: [12, 8], ahead: [16, 19], lookY: [1.2, 1.3], fov: 46, roll: [-6, 2], ground: GY });
    pieces.wheel = { pose: () => {}, cam: t => { const c = over(t), m = sm(t); return CS.deepLens(c, v(m.x + m.dir[0] * 12, GY + 1, m.z + m.dir[1] * 12), 6); }, big: true, subject: [] };
  }
  // ---- S41 saddleCut: a rider cuts the man who turned down; his three beside him (HORSE_RIDING act VIII cut5)
  { const T41 = TT.saddleCut, f41 = n => T41 + n * F, TC = Math.round(43.633 * 30) / 30, QR1 = mount(H.QR1, P.QR1), cutter = 'qiCav1:0';
    // (the rider rides his copy's track, laid across so that on the frame of the cut the man is 1.25 m to his left and 0.9 m ahead of
    //  his horse's middle: on the battle's own line the man was beside and behind his shoulder, where no cut of the kit reaches)
    const TURN = rear[2], h0 = B.horseOf(cutter, TC), hf = [-Math.sin(h0.yaw), -Math.cos(h0.yaw)], hr = [Math.cos(h0.yaw), -Math.sin(h0.yaw)];
    const want = [h0.x + hf[0] * .9 - hr[0] * 1.25, h0.z + hf[1] * .9 - hr[1] * 1.25], shiftX = TURN.mk[0] - want[0], shiftZ = TURN.mk[1] - want[1];
    const QP = trackPath(B, cutter, 41.4, 46.0, { horse: H.QR1, groundAt, phase: .3, dx: shiftX, dz: shiftZ }), Pp = A.posesFor(P.TURNER), BRACED = A.addPose(Pp.shieldBrace, { lean: .1 });
    const turnerMark = { x: TURN.mk[0], z: TURN.mk[1] };
    const toward = (fig, st, point) => { fig.updateMatrixWorld(true); const d = point.clone().sub(fig.armR.getWorldPosition(v())), c = Math.cos(st.yaw), sn = Math.sin(st.yaw), n = d.length() || 1; return [(d.x * c - d.z * sn) / n, d.y / n, (-d.x * sn - d.z * c) / n]; };
    let CUT = null, fall = null; dustOf(QP, 43.0, 44.7);
    const turnerAt = (s, t = s) => { if (fall && s >= TC) { const q = fall(s), { x, z, yaw, ...rest } = q; ctx.pose(P.TURNER, { x, z, yaw, phase: 0, stride: 0 }, t, rest); return; }
      const r = A.resolve(P.TURNER, { x: turnerMark.x, z: turnerMark.z, yaw: RIDERS + .25, y: GY }, A.addPose(BRACED, { lean: .04 * Math.sin(s * 3) })); ctx.pose(P.TURNER, r, t, r.q); return r; };
    const qrAt = s => { H.QR1.visible = true; return QR1.ride(QP.at(s), { path: QP, hands: 'left', extra: CUT ? cutAt(P.QR1, CUT, TC)(s) : {} }); };
    // the arm aimed at his head as he stands braced, and the man put under the blade's last tenth; then moved until it is 3-7 cm in him
    ctx.setNow(TC); turnerAt(TC); const head = P.TURNER.head.localToWorld(v(0, .6, 0));
    qrAt(TC); let aim = toward(P.QR1, QP.at(TC), head); CUT = cutPoses(P.QR1, aim, { lean: .2, twist: .3 * Math.sign(aim[0] || 1), tilt: -.5 * Math.sign(aim[0] || 1) });
    for (let n = 0; n < 6; n++) { qrAt(TC); P.QR1.updateMatrixWorld(true); const tip = P.QR1.props.weapon.localToWorld(v(0, P.QR1.props.tip.position.y * .9, 0)); turnerAt(TC); const h = P.TURNER.head.localToWorld(v(0, .6, 0)); turnerMark.x += (tip.x - h.x) * .8; turnerMark.z += (tip.z - h.z) * .8; }
    let depth = null; for (let n = 0; n < 14; n++) { qrAt(TC); turnerAt(TC); P.TURNER.updateMatrixWorld(true); const c = SF.contact(P.QR1, P.TURNER, { hands: false }); depth = c.depth; if (c.depth >= .03 && c.depth <= .07) break; const f = [-Math.sin(QP.at(TC).yaw), -Math.cos(QP.at(TC).yaw)], rgt = [f[1], -f[0]]; const step = (.05 - clamp(c.depth, -.5, .5)) * .7; turnerMark.x -= rgt[0] * step * Math.sign(aim[0] || 1); turnerMark.z -= rgt[1] * step * Math.sign(aim[0] || 1); }
    const r0 = turnerAt(TC - F); fall = A.collapse(P.TURNER, { at: TC, kind: 'fold', from: BRACED, mark: { x: turnerMark.x, z: turnerMark.z, yaw: RIDERS + .25 }, dir: [-.4, -.6], ground: GY });
    const dropT = dropProp(scene, P.TURNER.props.weapon, s => turnerAt(s), TC + 4 * F, [-.5, -.3], GY);
    ctx.impacts.push({ t: TC, weight: 3, stop: true, at: [turnerMark.x, GY + 1.6, turnerMark.z], dir: [-1, -.3, 0], name: 'the cut from the saddle' });
    for (const e of fall.events ?? []) ctx.events.push({ n: 8, low: .3, back: .2, size: .5, ...e });
    ctx.cut = { depth, mark: { ...turnerMark }, aim };
    // his three: RF2 sets his board beside him and backs away; RF1 lifts his sword at the next rider, then turns and runs; RF3 breaks and runs into his block
    const three = [rear[3], rear[1], rear[4]];
    const RF3go = runner(ctx, P.RF3, [[T41 - 1, three[2].mk[0], three[2].mk[1]], [f41(2), three[2].mk[0], three[2].mk[1]], [f41(14), three[2].mk[0] - 2.4, three[2].mk[1] - 1.4], [f41(44), three[2].mk[0] - 7, three[2].mk[1] - 4.6]], { carry: 'shield', extra: (s, w) => ({ headYaw: 1.4 * smooth(f41(10), f41(13), s) * (1 - smooth(f41(17), f41(21), s)) }) });
    const RF1go = runner(ctx, P.RF1, [[T41 - 1, three[1].mk[0], three[1].mk[1]], [f41(18), three[1].mk[0], three[1].mk[1]], [f41(30), three[1].mk[0] - 2.2, three[1].mk[1] + 2.2], [f41(60), three[1].mk[0] - 7, three[1].mk[1] + 7]], { carry: 'weapon' });
    const PR1 = A.posesFor(P.RF1), UP1 = { ...PR1.heroStand, ...A.reach(P.RF1, PR1.heroStand, { side: 'R', toward: [.2, .9, .4], extend: .9, blade: 'arm' }) };
    const RF2back = s => ({ hips: [0, 0, .12 * smooth(f41(18), f41(26), s)] });
    const RF2go = runner(ctx, P.RF2, [[T41 - 1, three[0].mk[0], three[0].mk[1]], [f41(28), three[0].mk[0], three[0].mk[1]], [f41(40), three[0].mk[0] - 1.0, three[0].mk[1] - 2.2], [f41(70), three[0].mk[0] - 4.5, three[0].mk[1] - 7.5]], { carry: 'shield' });
    const pose = (s, t) => { qrAt(s); turnerAt(s, t); dropT?.(s);
      if (s < f41(28)) three[0].at(s, t, RF2back(s)); else RF2go(s, t);
      if (s < f41(18)) three[1].at(s, t, { armR: [.6 * smooth(f41(0), f41(6), s), .1 * smooth(f41(0), f41(6), s)] }); else RF1go(s, t);
      if (s < f41(2)) three[2].at(s, t); else RF3go(s, t); };
    const QM = R.mountMeasure(H.QR1, P.QR1);
    const lens = t => { const k = t - T41, st = QP.sample(TC), f = [-Math.sin(st.yaw), -Math.cos(st.yaw)], rgt = [f[1], -f[0]], off = ((turnerMark.x - st.x) * rgt[0] + (turnerMark.z - st.z) * rgt[1]), out = Math.sign(off || -1) * Math.max(1.2, Math.abs(off) * 1.4), d = 6.6 - .45 * k;
      return cam([turnerMark.x - f[0] * d + rgt[0] * (out - off), GY + 1.75, turnerMark.z - f[1] * d + rgt[1] * (out - off)], [turnerMark.x, GY + 1.5, turnerMark.z], 40); };
    snap(T41, [['QR1', 'fury'], ['TURNER', 'fear', { look: 'QR1' }], ['RF2', 'resolve'], ['RF1', 'fury'], ['RF3', 'fear']]);
    beat(43.50, 'QR1', 'shout', { blink: false }); beat(TC + .03, 'TURNER', 'surprise', { look: null, blink: false }); beat(TC + .1, 'TURNER', 'pain', { blink: false }); beat(44.25, 'TURNER', 'asleep');
    beat(43.75, 'RF2', 'alarm', { look: 'TURNER' }); beat(44.10, 'RF2', 'fear'); beat(43.85, 'RF1', 'fear');
    const figs = [P.TURNER, P.RF2, P.RF1, P.RF3, P.QR1];
    pieces.saddleCut = { pose, cam: impactCam(t => few(lens(t), figs, 6), [{ t: TC, weight: 3, stop: 0, at: [turnerMark.x, GY + 1.6, turnerMark.z], dir: [-1, -.3, 0] }]), subject: figs, horses: [H.QR1], hide: [...REAR, cutter, ...ids('rdInf3', [48, 49, 50, 51, 52, 53])], near: { at: [turnerMark.x, turnerMark.z], r: 6 } };
    ctx.gone.push(['rdInf3:62', T41]);
  }
  // ---- S42 bowl: a horse's shoulder bowls a man over (HORSE_RIDING act VIII bowl8)
  { const T42 = TT.bowl, TB = T42 + 4 * F, BW = P.BW, man = B.where('rdInf3:65', 44.6), yaw = yawOfBearing(130), Pp = A.posesFor(BW), QR2 = mount(H.QR2, P.QR2);
    const heading = 320, f = [Math.sin(heading * D2R), -Math.cos(heading * D2R)], rgt = [-f[1], f[0]], laneOff = R.MODEL.barrelHalf * H.QR2.size + .27;
    const C = [man.x + rgt[0] * laneOff, man.z + rgt[1] * laneOff], QP = R.ridePath([[T42 - 1.4, C[0] - f[0] * 8 * 1.4 - f[0] * 8 * .133, C[1] - f[1] * 8 * 1.4 - f[1] * 8 * .133], [T42 + 2, C[0] + f[0] * 8 * 1.87, C[1] + f[1] * 8 * 1.87]], { horse: H.QR2, groundAt, phase: .4 });
    const r0 = A.resolve(BW, { x: man.x, z: man.z, yaw, y: GY }, Pp.shieldBrace);
    const bowl = SF.knockdown(BW, { at: TB, from: [man.x, man.z], dir: [-rgt[0] * .7 + f[0] * .7, -rgt[1] * .7 + f[1] * .7], dist: 1.9, apex: .4, slide: .5, ground: GY, yaw, air: 6, from0: { x: r0.x, z: r0.z, yaw: r0.yaw, y: GY, ...r0.q } });
    dustOf(QP, 44.5, 45.7); for (const e of bowl.events ?? []) ctx.events.push({ n: 14, low: .3, back: .2, size: .55, ...e });
    ctx.impacts.push({ t: TB, weight: 2, stop: true, at: [man.x, GY + 1.2, man.z], dir: [f[0], 0, f[1]], name: 'the horse\'s shoulder' });
    const bw = (s, t) => { if (s >= TB) { const q = bowl(s), { x, z, yaw: y, ...rest } = q; ctx.pose(BW, { x, z, yaw: y, phase: 0, stride: 0 }, t, rest); return; } ctx.pose(BW, r0, t, r0.q); };
    const P6 = [man.x - rgt[0] * 1.3 + f[0] * .6, man.z - rgt[1] * 1.3 + f[1] * .6], P7 = [man.x - rgt[0] * .9 - f[0] * 1.2, man.z - rgt[1] * .9 - f[1] * 1.2];
    const rf6 = runner(ctx, P.RF6, [[T42 - 1, P6[0], P6[1]], [T42 + 4 * F, P6[0], P6[1]], [T42 + 12 * F, P6[0] - rgt[0] * 1.6, P6[1] - rgt[1] * 1.6], [T42 + 2, P6[0] - rgt[0] * 4 - f[0] * 6, P6[1] - rgt[1] * 4 - f[1] * 6]], { carry: 'shield' });
    const rf7 = stander(ctx, P.RF7, { mark: P7, yaw: yaw - .3, base: 'shieldBrace', seed: 37, carry: { L: 'board', R: 'rest' } });
    const pose = (s, t) => { H.QR2.visible = true; QR2.ride(QP.at(s), { path: QP, hands: 'left', extra: A.reach(P.QR2, {}, { side: 'R', toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] }) }); bw(s, t);
      rf6(s, t); rf7(s, t, { twist: -1.2 * smooth(T42 + 5 * F, T42 + 14 * F, s), hips: [.25 * smooth(T42 + 5 * F, T42 + 14 * F, s), 0, 0] }); };
    const lens = t => { const k = t - T42, d = [-Math.sin(yaw), -Math.cos(yaw)], away = [-rgt[0], -rgt[1]]; return cam([man.x + d[0] * (4.6 - .4 * k) + away[0] * 3.4, GY + 1.0, man.z + d[1] * (4.6 - .4 * k) + away[1] * 3.4], [man.x - d[0] * .6, GY + 1.2, man.z - d[1] * .6], 44); };
    snap(T42, [['BW', 'alarm', { look: 'QR2' }], ['RF6', 'fear'], ['RF7', 'resolve'], ['QR2', 'fury']]); beat(44.77, 'BW', 'pain', { look: null, blink: false }); beat(45.30, 'BW', 'asleep'); beat(44.80, 'RF7', 'alarm', { blink: false });
    const figs = [BW, P.RF6, P.RF7, P.QR2];
    pieces.bowl = { pose, cam: impactCam(t => few(lens(t), figs, 6), [{ t: TB, weight: 2, stop: 0, at: [man.x, GY + 1.2, man.z], dir: [f[0], 0, f[1]] }]), subject: figs, horses: [H.QR2], hide: ids('rdInf3', [63, 64, 65, 66, 53, 54]), near: { at: [man.x, man.z], r: 6 } };
    ctx.gone.push(['rdInf3:65', T42]);
  }
  // ---- S43 pullUp: two riders pull up, one rears; two raiders give way (HORSE_RIDING act II stop and rear, act VIII held5)
  { const T43 = TT.pullUp, f43 = n => T43 + n * F, SPOT = [14.5, 21.5], heading = 300, f = [Math.sin(heading * D2R), -Math.cos(heading * D2R)], rgt = [-f[1], f[0]];
    const QR3 = mount(H.QR3, P.QR3), QR4 = mount(H.QR4, P.QR4);
    const P3 = R.ridePath([[T43 - 1.4, SPOT[0] - f[0] * 11, SPOT[1] - f[1] * 11], [f43(4), SPOT[0] - f[0] * 2.4, SPOT[1] - f[1] * 2.4], [f43(19), SPOT[0], SPOT[1], { stop: true }], [T43 + 4, SPOT[0], SPOT[1]]], { horse: H.QR3, groundAt, phase: .2, skids: [[f43(5), f43(19)]], rears: [{ at: f43(23), up: 9, hold: 16, down: 7 }] });
    const S4 = [SPOT[0] - rgt[0] * 3.4 + f[0] * 2, SPOT[1] - rgt[1] * 3.4 + f[1] * 2];
    const P4 = R.ridePath([[T43 - 1, S4[0] - f[0] * 8 + rgt[0] * 2, S4[1] - f[1] * 8 + rgt[1] * 2], [f43(18), S4[0] - f[0] * 1.5, S4[1] - f[1] * 1.5], [f43(30), S4[0], S4[1], { stop: true }], [T43 + 4, S4[0], S4[1]]], { horse: H.QR4, groundAt, phase: .6, skids: [[f43(22), f43(30)]] });
    dustOf(P3, 45.5, 47); dustOf(P4, 45.5, 47); const SWUP = A.reach(P.QR3, {}, { side: 'R', toward: [.15, 1, .1], extend: 1, blade: 'arm' }), OUT4 = A.reach(P.QR4, {}, { side: 'R', toward: [.6, .2, .8], extend: 1, blade: 'arm' }), CARRY = f => A.reach(f, {}, { side: 'R', toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] }), C3 = CARRY(P.QR3), C4 = CARRY(P.QR4);
    const R6 = [SPOT[0] + f[0] * 2.5 + rgt[0] * .6, SPOT[1] + f[1] * 2.5 + rgt[1] * .6], R7 = [SPOT[0] + f[0] * 3.2 - rgt[0] * 1.8, SPOT[1] + f[1] * 3.2 - rgt[1] * 1.8], facing = yawOfBearing(heading + 180);
    const rf6 = stander(ctx, P.RF6, { mark: R6, yaw: facing, base: 'shieldBrace', seed: 36, carry: { L: 'board', R: 'rest' } });
    const rf6run = runner(ctx, P.RF6, [[f43(30) - .1, R6[0] + f[0] * .14, R6[1] + f[1] * .14], [f43(30), R6[0] + f[0] * .14, R6[1] + f[1] * .14], [T43 + 3, R6[0] + f[0] * 12, R6[1] + f[1] * 12]], { carry: 'shield' });
    const rf7run = runner(ctx, P.RF7, [[f43(4) - .1, R7[0], R7[1]], [f43(4), R7[0], R7[1]], [T43 + 3, R7[0] - rgt[0] * 14, R7[1] - rgt[1] * 14]], { carry: 'weapon', extra: s => ({ headYaw: 1.3 * smooth(f43(12), f43(15), s) * (1 - smooth(f43(19), f43(23), s)) }) });
    const drop6 = dropProp(scene, P.RF6.props.weapon, s => rf6(s, s), f43(12), [.3, .3], GY);
    const pose = (s, t) => { H.QR3.visible = H.QR4.visible = true;
      QR3.ride(P3.at(s), { path: P3, hands: 'left', extra: A.blendPose(C3, SWUP, smooth(f43(23), f43(31), s), P.QR3, true) });
      QR4.ride(P4.at(s), { path: P4, hands: 'left', extra: A.blendPose(C4, OUT4, smooth(f43(20), f43(28), s), P.QR4, true) });
      if (s < f43(30)) rf6(s, t, { hips: [0, 0, .14 * smooth(f43(0), f43(12), s)], armL: [.9 * smooth(f43(23), f43(26), s), 0] }); else rf6run(s, t); drop6?.(s);
      if (s < f43(4)) ctx.pose(P.RF7, A.resolve(P.RF7, { x: R7[0], z: R7[1], yaw: facing, y: GY }, A.posesFor(P.RF7).shieldBrace), t, A.resolve(P.RF7, { x: R7[0], z: R7[1], yaw: facing, y: GY }, A.posesFor(P.RF7).shieldBrace).q); else rf7run(s, t); };
    const QM = R.mountMeasure(H.QR3, P.QR3), lens = t => { const k = t - T43, left = [-rgt[0], -rgt[1]], d = (1.95 - .06 * k) * QM.head + 2.2; return cam([SPOT[0] + left[0] * d + f[0] * .2 * QM.head, GY + .5 * QM.head, SPOT[1] + left[1] * d + f[1] * .2 * QM.head], [SPOT[0] + f[0] * .2 * QM.head, GY + .74 * QM.head, SPOT[1] + f[1] * .2 * QM.head], 40); };
    snap(T43, [['QR3', 'fury'], ['QR4', 'fury'], ['RF6', 'fear'], ['RF7', 'fear']]); beat(46.45, 'QR3', 'shout', { blink: false }); beat(46.40, 'QR4', 'shout', { blink: false }); beat(46.37, 'RF6', 'alarm', { blink: false });
    const figs = [P.QR3, P.QR4, P.RF6, P.RF7];
    pieces.pullUp = { pose, cam: t => few(lens(t), figs, 6), subject: figs, horses: [H.QR3, H.QR4], near: { at: SPOT, r: 7 } };
  }
  // ---- S44 rout (big view): the south block runs, from ahead of it (CS.fleeing), riders among its last men
  const RFROM = 44.6, rd3 = B.units.find(u => u.id === 'rdInf3'), alive = new Set(B.men.filter(m => m.unit === 'rdInf3' && !(B.state(m.idx, 45.6).dead > .2)).map(m => m.id));
  const to = [49, 89], from0 = (() => { let x = 0, z = 0, n = 0; for (const id of alive) { const w = B.where(id, 45.6); x += w.x; z += w.z; n++; } return [x / n, z / n]; })();
  const dirR = (() => { const d = [to[0] - from0[0], to[1] - from0[1]], L = Math.hypot(...d); return [d[0] / L, d[1] / L]; })();
  const ROUT = { ...rd3, facing: dirR, slots: rd3.slots.filter(s => alive.has(s.id)) };
  const routAt = s => CS.fleeing(ROUT, s, { from: RFROM, at: from0, fan: .6, speed: [5.6, 6.4], looks: .33, drops: .33, y: GY }).map(e => ({ ...e, key: e.id }));
  ctx.rout = { alive, from: 45.6, at: routAt };
  { const massAt = t => { const L = routAt(t); let x = 0, z = 0; for (const e of L) { x += e.x; z += e.z; } return { x: x / L.length, z: z / L.length, dir: dirR }; };
    const over = CS.overTheMass(massAt, { at: TT.rout, len: 3.2, back: [-34, -14], up: [21, 17], side: [-8, -3], ahead: [-6, -10], lookY: [1, 1.2], fov: 46, roll: [4, -3], ground: GY });
    pieces.rout = { pose: () => {}, cam: t => { const m = massAt(t); return CS.deepLens(over(t), v(m.x, GY + 1, m.z), 7); }, big: true, subject: [] }; }
  // ---- S45 lastOfRout: three run at a lens on the snow ahead of them, riders behind (CROWD S8)
  { const T45 = TT.lastOfRout, sp = [5.9, 6.1, 5.8], start = [[13.0, 42.2], [11.4, 43.6], [14.6, 41.2]], WHO = A.groupRun(3, 53);
    const three = ['RF11', 'RF10', 'RF13'].map((n, k) => { const [x, z] = start[k], go = [[T45 - 2, x - dirR[0] * sp[k] * 2, z - dirR[1] * sp[k] * 2], [T45 + 3, x + dirR[0] * sp[k] * 3, z + dirR[1] * sp[k] * 3]];
      return { fig: P[n], go: runner(ctx, P[n], go, { carry: n === 'RF11' ? 'pump' : n === 'RF10' ? 'weapon' : 'shield', who: WHO[k], extra: (s, w) => {
        const g = (a, b) => smooth(T45 + a * F, T45 + (a + 4) * F, s) * (1 - smooth(T45 + (b - 4) * F, T45 + b * F, s));
        return n === 'RF10' ? { headYaw: .95 * g(23, 36), twist: .22 * g(23, 36) } : n === 'RF11' ? { headYaw: -.9 * Math.max(g(18, 24), g(47, 62)), twist: -.2 * Math.max(g(18, 24), g(47, 62)) } : { headPitch: .18 * (1 - g(52, 67)), headYaw: -.7 * g(52, 67) }; } }) }; });
    if (P.RF11.props.weapon) P.RF11.userData.dropped = true;
    const QRs = ['QR2', 'QR5'].map((n, k) => { const m = mount(H[n], P[n]), lead = [start[1][0] - dirR[0] * (39 - 6 * (T45 - T45)) + [-3.5, 3.2][k] * dirR[1], start[1][1] - dirR[1] * 39 - [-3.5, 3.2][k] * dirR[0]];
      const p = R.ridePath([[T45 - 1, lead[0] - dirR[0] * 16, lead[1] - dirR[1] * 16], [T45 + 3, lead[0] + dirR[0] * 16 * 4, lead[1] + dirR[1] * 16 * 4]], { horse: H[n], groundAt, phase: [.2, .6][k] });
      const arm = A.reach(P[n], {}, { side: 'R', toward: [.5, .78, .38], extend: 1, blade: 'arm' }); dustOf(p, 48.9, 51.5); return { fig: P[n], h: H[n], m, p, arm }; });
    const pose = (s, t) => { for (const r of three) { if (r.fig === P.RF11 && r.fig.props.weapon) r.fig.props.weapon.visible = false; r.go(s, t); } for (const q of QRs) { q.h.visible = true; q.m.ride(q.p.at(s), { path: q.p, hands: 'left', extra: q.arm }); } };
    pose(T45, T45);
    const ahead3 = travelCam(t => three[1].go.route(t), { side: 1, dist: .5, height: .55, ground: GY, lookUp: 1.3, ahead: 5.4, gain: -.8, aim: 1, fov: 40, tilt: -6, from: T45 });
    const whip = whipIn(ahead3, { at: T45, frames: 11, hold: 2, from: () => frameFor(P.RF10, { size: 2.5, height: 'chest', side: 'frontLeft', tilt: 9, fov: 30 }) });
    snap(T45, [['RF10', 'fear'], ['RF11', 'alarm'], ['RF13', 'fear']]); beat(49.80, 'RF10', 'alarm', { blink: false }); beat(50.35, 'RF10', 'fear'); beat(49.32, 'RF11', 'fear'); beat(50.60, 'RF11', 'surprise', { blink: false }); beat(50.80, 'RF13', 'alarm', { blink: false });
    const figs = three.map(r => r.fig);
    pieces.lastOfRout = { pose, cam: Object.assign(t => CS.fewLens(whip(t), headOf(P.RF10), { behind: 7 }), { whip: whip.whip }), subject: figs, horses: QRs.map(q => q.h), smear: whipSmear(Object.assign(t => whip(t), { whip: whip.whip })), near: { r: 7, fig: P.RF10 } };
  }
  // ---- S46 haldorEnd: Haldor looks over the field; his guards; the anvil cheers
  { const T46 = TT.haldorEnd, f46 = n => T46 + n * F, M = [10.5, 13], mk = markOf(M, 130), G = ['QF1', 'QF2', 'QF3', 'QF4'].map(n => P[n]), seats = [[-2.4, .1], [-1.2, -.1], [1.3, .15], [2.5, -.1]], arr = [6, 10, 15, 20];
    const guards = G.map((fig, k) => { const [x, z] = mk(...seats[k]), back = [x - 7, z + (k - 1.5) * 1.2], tArr = f46(arr[k]), Pp = A.posesFor(fig), yaw = yawOfBearing(90 + [20, -10, -30, 10][k]);
      const go = route([[T46 - 2.5, back[0] - 5, back[1]], [tArr - .9, back[0] + 4.5, back[1] + (z - back[1]) * .6], [tArr, x, z, { yaw }], [tArr + .2, x, z, { yaw }]], { leg: fig });
      const sb = stander(ctx, fig, { mark: [x, z], yaw, base: k === 1 ? 'leanOnWeapon' : k === 2 ? 'heroStand' : 'restStand', seed: 90 + k,
        beats: k === 0 ? [{ name: 'a shout', at: f46(24), wind: Pp.cheerWind, hit: Pp.cheer, anticipation: 5, strike: 3, hold: 14, settle: 10, then: Pp.heroStand }] : k === 3 ? [{ name: 'sword up', at: f46(40), wind: Pp.cheerWind, hit: Pp.cheer, anticipation: 5, strike: 3, hold: 16, settle: 10, then: Pp.cheer }] : [] });
      return (s, t) => { if (s < tArr) { const w = go(s); ctx.pose(fig, w, t, { ...A.runStyle(w, { carry: 'shield', weight: 1 }), keepIn: true }); } else sb(s, t, k === 2 ? { headYaw: .4 * smooth(f46(20), f46(30), s) } : null); }; });
    const ARMS = { low: A.reach(P.HALDOR, {}, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }), side: A.reach(P.HALDOR, {}, { side: 'R', toward: [.45, -.88, -.05], extend: .98, blade: [.1, -.6, .8] }) };
    const halArm = s => A.blendPose(ARMS.low, ARMS.side, smooth(f46(30), f46(42), s), P.HALDOR, true);
    const pose = (s, t) => { ctx.acts12.haldorAt(s, A.addPose(halArm(s), { headPitch: .1 * smooth(f46(48), f46(52), s) * (1 - smooth(f46(54), f46(60), s)) })); guards.forEach(g => g(s, t)); };
    pose(f46(40), f46(40)); const c0 = frameFor(P.HALDOR, { size: .7, height: 'chest', side: 40, tilt: 9, fov: 40, also: G });
    const base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: T46, rate: .08, arc: 2 });
    snap(T46, [['HALDOR', 'fury', { look: v(40, GY + 1.6, 70) }], ['QF1', 'fury'], ['QF2', 'groggy'], ['QF3', 'notice', { look: 'HALDOR' }], ['QF4', 'resolve']]);
    beat(52.07, 'HALDOR', 'resolve'); beat(52.40, 'HALDOR', 'resolve', { look: v(30, GY + 1.6, -20) }); beat(53.00, 'HALDOR', 'calm');
    beat(52.20, 'QF1', 'joy', { blink: false }); beat(53.10, 'QF2', 'smile'); beat(52.60, 'QF3', 'smile', { look: v(30, GY + 1.6, 30) }); beat(52.75, 'QF4', 'joy');
    const cheer = (st, s) => (st.side !== 'qi' || !/^qiInf/.test(st.unit) ? 0 : smooth(50.5 + .9 * ((st.idx * .618) % 1), 50.9 + .9 * ((st.idx * .618) % 1), s) * (.6 + .4 * Math.abs(Math.sin(s * (2.2 + (st.idx % 7) * .1) + st.idx))));
    pieces.haldorEnd = { pose, cam: t => few(base(t), [P.HALDOR, ...G], 8), subject: [P.HALDOR, ...G], horses: [H.HALDOR], crowd: { mod: (e, st, s) => { const b = cheer(st, s); if (b > 0 && !(e.dead > 0)) { e.brandish = b; e.expr = 'fierce'; } } }, near: { at: M, r: 6, dead: true } };
  }
  return { pieces };
}
