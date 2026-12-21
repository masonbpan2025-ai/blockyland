// The Alliance Rush, what is on the field in every shot (the dragon, the hoglins on the battle's tracks, Tusker-Khan on
// his, Qi's captain and his three riders, Chu's witch and her shamans, the two wings' men as they run) and Acts I and II
// (ANNOTATED_STORY-alliance-rush.md section 4): the hosts and the order, and the rush cut across in nine views. Each
// shot is a set piece: { pose(s, t), cam(t), subject, big, hide, lensClear, behind } (s the battle's clock, t the film's).
import * as T from 'three';
import * as A from '../cineActing.js';
import * as R from '../cineRide.js';
import * as AB from '../cineArmyBattle.js';
import * as CS from '../cineCrowdShots.js';
import { route } from '../cineGait.js';
import { frameFor, pushIn, travelCam } from '../cineCamera.js';
import { tuskToss, applyTusk } from '../cineBeastCharge.js';
import { v, F, D2R, clamp, lerp, ease, smooth, yawOfBearing, headOf, few, cam, stander, runner, trackKeys } from './hammerAnvilOpusKit.js';
import { PT, RUN, BANK, TERRACE, groundY, GALLOP, charge, HOG_SIZE } from './allianceRushPlan.js';
import { TUSKER_RIDE, hasBoard } from './allianceRushCast.js';
import { S0 } from './allianceRushStory.js';

/** A set jaw (round 02): the brows down, the lids narrowed, the mouth turned down. The face script's GRIM smirks (smirk .65): on a soldier before a charge it read as a grin. */
export const GRIM = { lidU: .22, lidL: .22, browY: -.8, browTilt: 22, gazeY: .15, smile: -.5, mouthW: 2.0, headPitch: -.14, stare: 1, body: -.8 };

const EAST = yawOfBearing(90), WEST = yawOfBearing(270);
const pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
/** Where the wings' men stand in the rank at the order, and where each is when the fronts have met (allianceRushActsB.js's fights begin there). */
export const AL_WING = { LU2: [41.0, [-5.2, 42.0]], LU1: [42.5, [-4.0, 43.5]], LS1: [44.0, null], Q2: [45.5, [-5.4, 44.9]], Q1: [47.0, null], Q3: [48.5, [-5.1, 47.4]], PG2: [50.0, [-3.9, 46.1]], PG1: [51.5, null], PG3: [53.0, null] };
export const CHU_WING = { C8: [40.3, 4.2], C2: [42.8, 10.0], C7: [44.4, null], C6: [45.9, 10.6], C1: [47.1, 10.2], CL1: [48.2, null], C3: [50.6, null], CL2: [53.0, null], C9: [55.0, 8.5] };
/** Chu's three who go first (the film's first fights are theirs); the six behind them start half a second later. */
export const CHU_FIRST = ['CL1', 'CL2', 'C7'];
export const HG4_HOME = [-47.0, 55.6], HIT7 = { at: [3.6, 44.4], t: 8.7 };

export function createWorld(ctx) {
  const { GY, B, F: P, H, G, scene, dragon, DP, breath, beat } = ctx, flat = () => GY, TOP = GY + TERRACE;
  const mount = (horse, rider) => R.createMount(horse, rider, q => { const { x, z, yaw, ...rest } = q; ctx.pose(rider, { x, z, yaw, phase: 0, stride: 0 }, ctx.now, { y: GY, ...rest }); });
  const W = { TOP };
  // ---- the hoglins on the battle's tracks; a tusk attack on each blow the battle gives them
  const HP = [0, 1, 2, 3].map(k => { const id = `hog${k}:0`, h0 = B.horseOf(id, PT.from); return R.ridePath([[PT.from, h0.x, h0.z, { stop: true }], ...trackKeys(B, id, 0, PT.end - .2, .2)], { horse: G['HG' + k], groundAt: flat, phase: .15 + .23 * k, yaw0: R.headingOf(1, 0) }); });
  const TK = [0, 1, 2, 3].map(k => { const idx = B.byId(`hog${k}:0`).idx; return B.blows.filter(b => b.by === idx).map(b => tuskToss({ at: b.t })); });
  const tuskAt = (list, s) => { let k = 0; for (const f of list) { const x = f(s); if (Math.abs(x) > Math.abs(k)) k = x; } return k; };
  const TM = mount(G.HG1, P.TUSK);
  W.HP = HP; W.TK = TK;
  function hoglins(s) {
    for (let k = 0; k < 4; k++) { const hg = G['HG' + k], st = HP[k].at(clamp(s, HP[k].t0, HP[k].t1 - 1e-3)), tk = tuskAt(TK[k], s); hg.visible = true;
      if (k === 1) TM.ride(st, { path: HP[1], ...TUSKER_RIDE(clamp(Math.abs(tk) * 1.2)) }); else hg.pose(st);
      if (tk) applyTusk(hg, tk); }
  }
  // ---- the fifth hoglin (the film's own): at the wing's south end, through Chu's wing at the meeting (allianceRushActsB.js gives it its later runs)
  const hp4a = R.ridePath([[PT.from, ...HG4_HOME, { stop: true }], [0, ...HG4_HOME], [.7, HG4_HOME[0] + 1.2, HG4_HOME[1] - .1], [6.5, -14.4, 50.0], [HIT7.t, HIT7.at[0] - 1.6, HIT7.at[1]], [9.7, 12.0, 40.0], [11.2, 22, 41], [12.4, 27, 46]], { horse: G.HG4, groundAt: flat, phase: .6, yaw0: R.headingOf(1, 0) });
  const tk4 = [tuskToss({ at: HIT7.t })]; W.hp4a = hp4a; W.tk4 = tk4;
  W.hog4 = (s, path = hp4a, tusks = tk4) => { const hg = G.HG4, st = path.at(clamp(s, path.t0, path.t1 - 1e-3)); hg.visible = true; hg.rotation.set(0, 0, 0); hg.pose(st); const tk = tuskAt(tusks, s); if (tk) applyTusk(hg, tk); return st; };
  // ---- Qi's captain and three of his riders: the captain's own way at their head, the three on their copies' tracks
  const cavIds = B.men.filter(m => m.unit === 'qiCav' && !B.downs.some(d => d.id === m.id)).slice(1, 4).map(m => m.id);
  const c0 = [-53, 64], HK = [[PT.from, ...c0, { stop: true }], [PT.cavGo - 1.3, ...c0], ...charge([PT.cavGo - 1.25, ...c0], [PT.cavPass - .25, 13, 61.5], GALLOP), [10.1, 27, 56], [11.5, 36, 45], [13.2, 37, 33], [PT.cavBack, 37, 29.5], [PT.cavBack + 1.0, 33, 30], [PT.cavStrike - .15, 16, 33], [22.7, 14, 47], [24.0, 9, 58], [26.4, 6, 66], [28.4, 14, 64], [30.3, 6.2, 58.2], [30.5, 5.6, 58.0], [34.3, 5.6, 58.0], [34.9, 4.2, 57.8], [36.6, -8, 56.4], [PT.end, -10, 56.2]];
  const HALP = R.ridePath(HK, { horse: H.HALDOR, groundAt: flat, yaw0: R.headingOf(1, 0), rears: [{ at: 30.62, up: 9, hold: 16, down: 7 }] }), MH = mount(H.HALDOR, P.HALDOR);
  const QCP = ['QC1', 'QC2', 'QC3'].map((n, k) => { const id = cavIds[k], h0 = B.horseOf(id, PT.from); return { n, id, m: mount(H[n], P[n]), path: R.ridePath([[PT.from, h0.x, h0.z, { stop: true }], ...trackKeys(B, id, PT.cavGo - 1.6, PT.end - .2, .2)], { horse: H[n], groundAt: flat, phase: .2 + .27 * k, yaw0: R.headingOf(1, 0) }) }; });
  ctx.gone.push(...cavIds.map(id => [id, -1]));
  const HAL = P.HALDOR, ARM = {
    low: A.reach(HAL, {}, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }),
    up: A.reach(HAL, {}, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }),
    level: A.reach(HAL, {}, { side: 'R', toward: [.12, -.05, 1], extend: 1, blade: 'arm' }),
    // (round 02, from the final frames: at the gallop the levelled blade pointed at `cavalry`'s low lens and lay across his mouth for the
    // whole shot. He carries it forward and high while he rides in, and levels it again as the lines meet.)
    ride: A.reach(HAL, {}, { side: 'R', toward: [.3, .55, 1], extend: 1, blade: 'arm' }),
  };
  const mixArm = (a, b, k) => A.blendPose(a, b, clamp(k), HAL, true);
  /** Haldor's sword arm: low; up as Chu's host moves (the cavalry is held: 0.3 s); levelled when his riders go (cavGo - 1.2); up again and levelled at the dragon (34.2). */
  W.haldorArm = s => { const up1 = .3, go1 = PT.cavGo - 1.2, RIDE1 = 8.0, up2 = 33.6, go2 = 34.25;
    if (s < up1) return ARM.low; if (s < up1 + .1) return mixArm(ARM.low, ARM.up, ((s - up1) / .1) ** 1.3); if (s < go1) return A.addPose(ARM.up, { armR: [.03 * Math.sin(s * 9), .03 * Math.cos(s * 9)] });
    if (s < go1 + .4) return mixArm(ARM.up, ARM.ride, ease((s - go1) / .4)); if (s < RIDE1) return A.addPose(ARM.ride, { armR: [.012 * Math.sin(s * 5), 0] });
    if (s < RIDE1 + .4) return mixArm(ARM.ride, ARM.level, ease((s - RIDE1) / .4)); if (s < up2) return A.addPose(ARM.level, { armR: [.012 * Math.sin(s * 5), 0] });
    if (s < up2 + .1) return mixArm(ARM.level, ARM.up, ((s - up2) / .1) ** 1.3); if (s < go2) return A.addPose(ARM.up, { armR: [.03 * Math.sin(s * 9), .03 * Math.cos(s * 9)] });
    return mixArm(ARM.up, ARM.level, ease((s - go2) / .3)); };
  W.HALP = HALP; W.QCP = QCP; W.cavIds = cavIds;
  W.haldor = s => { H.HALDOR.visible = true; return MH.ride(HALP.at(clamp(s, HALP.t0, HALP.t1 - 1e-3)), { path: HALP, hands: 'left', extra: { ...W.haldorArm(s) } }); };
  W.riders = (s, skip = []) => { for (const q of QCP) { if (skip.includes(q.n)) continue; H[q.n].visible = true; q.m.ride(q.path.at(clamp(s, q.path.t0, q.path.t1 - 1e-3)), { path: q.path, hands: 'left', extra: s > PT.cavGo + .4 && s < 26 ? { armR: [1.5, .2], elbowR: .5 } : {} }); } };
  for (const p of [HALP, ...QCP.map(q => q.path)]) { try { ctx.events.push(...R.dustEvents(p, { from: PT.cavGo, to: 12, amount: .8 })); } catch { /* outside its span */ } }
  // ---- Chu's witch and her two shamans: on, the halt, the order, down the step and on with the centre block; from 4.5 s they let the ranks pass them
  const CMD = [['WITCH', 0, 49.3], ['SH1', -1.7, 50.0], ['SH2', 1.7, 50.1]].map(([n, z, x0], k) => { const fig = P[n], xin = x0 + 6.3, x1 = x0 - 1.4 - 5.5 * 4.0;
    const walk = route([[PT.chuIn, xin, z], [PT.chuHalt + .15 * k, x0, z], [PT.chuHalt + .15 * k + .4, x0, z]], { leg: fig }), run = runner(ctx, fig, [[-.4, x0, z], [.35 + .12 * k, x0, z], [.9 + .12 * k, x0 - 1.4, z], [4.9, x1, z], [6.2, x1 - 5.0, z], [8.6, x1 - 11.5, z], [10, x1 - 13, z]], { carry: 'pump', who: A.groupRun(3, 17)[k], weight: 1 });
    return { n, fig, z, x0, walk, run, Pp: A.posesFor(fig) }; });
  const WIT = P.WITCH, STAFF = {
    carry: A.reach(WIT, {}, { side: 'L', toward: [-.42, -.35, .55], extend: .62, blade: [0, 1, 0] }),
    plant: A.reach(WIT, {}, { side: 'L', toward: [-.5, -.62, .42], extend: .8, blade: [0, 1, 0] }),
    dip: A.reach(WIT, {}, { side: 'L', toward: [-.5, -.5, .1], extend: .7, blade: [-.1, .95, -.3] }),
    up: A.reach(WIT, {}, { side: 'L', toward: [-.2, 1, .1], extend: 1, blade: 'arm' }),
    level: A.reach(WIT, {}, { side: 'L', toward: [-.1, .02, 1], extend: 1, blade: 'arm' }),
    run: A.reach(WIT, {}, { side: 'L', toward: [-.45, -.2, .6], extend: .6, blade: [-.05, .9, .42] }),
  };
  { const staff = WIT.props.staff, grip = staff.userData.grip ?? .62, show = keys => { const r = A.resolve(WIT, { x: 0, z: 0, yaw: 0, y: 0 }, { ...A.posesFor(WIT).heroStand, ...keys }); WIT.poseFn(WIT, { ...r, ...r.q, keepIn: true }); WIT.updateMatrixWorld(true); };
    let best = null; for (let e = .5; e <= 1.001; e += .0125) { const k = A.reach(WIT, {}, { side: 'L', toward: [-.5, -.8, .36], extend: e, blade: [0, 1, 0] }); show(k); const y = staff.localToWorld(v(0, -grip, 0)).y; if (!best || Math.abs(y - .012) < Math.abs(best.y - .012)) best = { k, y, e }; }
    STAFF.plant = best.k; W.staffPlant = { butt: +best.y.toFixed(3), extend: best.e }; }
  const mixW = (a, b, k) => A.blendPose(a, b, clamp(k), WIT, true);
  /** The staff: carried upright as she walks, set down on the halt (the butt on the ground at chuHalt + .35), up in 3 frames 0.6 s before the order and held 13, down level at the alliance by the order. */
  const ORD = -1.3667;
  W.staffArm = s => { const h = PT.chuHalt + .3;
    if (s < h) return STAFF.carry; if (s < h + .2) return mixW(STAFF.carry, STAFF.plant, ((s - h) / .2) ** 1.6); if (s < ORD - 8 * F) return STAFF.plant;
    if (s < ORD) return mixW(STAFF.plant, STAFF.dip, ease((s - ORD + 8 * F) / (8 * F))); if (s < ORD + 3 * F) return mixW(STAFF.dip, STAFF.up, ((s - ORD) / (3 * F)) ** 1.3);
    if (s < ORD + 16 * F) return A.addPose(STAFF.up, { armL: [.03 * Math.sin((s - ORD) * 9), .03 * Math.cos((s - ORD) * 9)] }); if (s < ORD + 29 * F) return mixW(STAFF.up, STAFF.level, ease((s - ORD - 16 * F) / (13 * F)));
    if (s < .35) return A.addPose(STAFF.level, { armL: [.012 * Math.sin(s * 5), 0] }); return mixW(STAFF.level, STAFF.run, ease((s - .35) / .5)); };
  W.ORD = ORD; W.CMD = CMD;
  W.command = (s, t) => { for (const c of CMD) { const arm = c.n === 'WITCH' ? W.staffArm(s) : null;
    if (s < PT.chuHalt + (c.n === 'WITCH' ? .15 : .55)) { const w = c.walk(s); ctx.pose(c.fig, w, t, { y: TOP, ...(arm ?? {}) }); continue; }
    if (s < .3) { const ans = c.n === 'WITCH' ? 0 : pulse(s, ORD + (c.n === 'SH1' ? 8 : 12) * F, ORD + (c.n === 'SH1' ? 12 : 16) * F, -.35, .1), base = A.addPose(c.Pp.heroStand, { lean: (c.n === 'WITCH' && s < ORD - 8 * F ? 0 : .02) * Math.sin(s * 1.3 + c.z), headYaw: .1 * Math.sin(s * .7 + c.z * 2) });   // (the staff's butt is on the ground: she does not sway on it)
      const r = A.resolve(c.fig, { x: c.x0, z: c.z, yaw: WEST, y: TOP }, ans > 0 ? A.blendPose(base, c.Pp.cheer, ans, c.fig) : arm ? A.addPose(base, arm) : base); ctx.pose(c.fig, r, t, { ...r.q, y: TOP, ...(arm ?? {}) }); continue; }
    c.run(s, t, arm ?? null); } };
  // ---- the wings' men through the rush: each on his own line to where he is at the meeting (the fights' own figures get their last metres from allianceRushActsB.js)
  const whoA = A.groupRun(9, 23), whoC = A.groupRun(9, 29);
  W.alRun = {}; W.chuRun = {}; W.alMark = {}; W.chuMark = {}; W.chuGo = {};
  /**
   * The rush (round 02; the reference's runners, shots 15-17): a light man leans 40-50 degrees into a sprint (the kit's run gives 30), a heavy one 20-30 (the
   * piglins keep the kit's); until the hosts close a board is carried at the side on an arm that swings (the rig turns a board on a free wrist flat to the
   * body), and it comes up for the meeting, on the cut to it; a left-hander's carry is the right-hander's mirrored (his sword arm folded on his own side).
   */
  W.rushKeys = (fig, who = {}) => { const heavy = /^(PG|TUSK)/.test(fig.name), lefty = fig.userData.hand === 'L', board = hasBoard(fig);
    return (s, w) => { const run = clamp(w.run ?? 0) * smooth(3.5, 6, w.speed ?? 0), out = {}, ph = (w.phase ?? 0) * (who.cadence ?? 1) + (who.phase ?? 0), sn = Math.sin(ph);
      if (!heavy) { out.lean = .25 * run; out.headPitch = .22 * run; }
      if (lefty) { const m = A.mirrorPose(A.runStyle(w, { carry: 'weapon', who, weight: 1 })); for (const k of ['armL', 'elbowL', 'wristL', 'armR', 'elbowR', 'wristR']) out[k] = m[k]; }
      if (board && s < S0.meet - 1e-6) Object.assign(out, { armL: [.1 - .38 * sn * run, -.16], elbowL: .32 + .22 * clamp(.5 - .5 * Math.sin(ph - .35)), wristL: undefined });
      return out; }; };
  Object.entries(AL_WING).forEach(([n, [z0, mark]], k) => { const fig = P[n], go = .04 + .5 * AB.rnd(k, 5) * .5, m = mark ?? [-.4, z0]; W.alMark[n] = [-49, z0];
    W.alRun[n] = keys => runner(ctx, fig, keys ?? [[-1, -49, z0], [go, -49, z0], [go + .55, -47.6, z0], [8.9 + .2 * AB.rnd(k, 6), m[0] - 1.2, m[1]], [9.25 + .2 * AB.rnd(k, 6), m[0], m[1]], [12, m[0] + .05, m[1]]], { carry: hasBoard(fig) ? 'shield' : 'weapon', who: whoA[k], weight: 1, extra: W.rushKeys(fig, whoA[k]) }); });
  /** A Chu wing man's run: the terrace, off the bank (the ground's arc under him: he tucks in the air and lands in a crouch), the field. */
  const bankRun = (fig, keys, who) => { const go = route(keys, { leg: fig }), Pp = A.posesFor(fig), rush = W.rushKeys(fig, who);
    const at = (s, t = s, more = null) => { const w = go(s), rs = A.runStyle(w, { carry: fig.props.shield ? 'shield' : 'weapon', who, weight: 1 }); let q = { ...rs, keepIn: true };
      if (fig.props.shield) { const Br = Pp.shieldBrace; q = { ...q, armL: Br.armL, elbowL: Br.elbowL, wristL: Br.wristL, twist: (q.twist ?? 0) - Math.sin(w.phase ?? 0) * (w.stride ?? 0) * .22 }; }
      { const r = rush(s, w); q = { ...q, ...r, lean: (q.lean ?? 0) + (r.lean ?? 0), headPitch: (q.headPitch ?? 0) + (r.headPitch ?? 0) }; }
      const d = BANK - w.x, air = d > 0 && groundY(w.x) > GY + .02 ? smooth(0, .5, d) : 0, land = pulse(d, 3.5, 3.9, 4.3, 5.6);
      if (air > 0) q = { ...A.blendPose(q, { ...q, ...A.POSES.leapTuck }, .8 * air, fig), stride: 1 - .7 * air };
      if (land > 0) q = { ...q, lean: (q.lean ?? 0) + .22 * land, hips: [0, -.2 * land, 0] };
      ctx.pose(fig, w, t, { ...q, ...(more ?? {}) }); return w; };
    at.route = go; return at; };
  Object.entries(CHU_WING).forEach(([n, [z, xEnd]], k) => { const fig = P[n], go = .05 + .45 * AB.rnd(k, 8) + (CHU_FIRST.includes(n) ? 0 : .55), xe = xEnd ?? 2.4, lead = [0, 1.1, 2.6, .5, 1.9, 3.2, .8, 2.2, 1.4][k];
    W.chuGo[n] = go;
    W.chuMark[n] = [51 + lead * .5, z];
    W.chuRun[n] = keys => bankRun(fig, keys ?? [[-1, 51 + lead * .5, z], [go, 51 + lead * .5, z], [go + .5, 49.7 + lead * .5, z], [9.05 + .25 * AB.rnd(k, 9), xe + 1.2, z], [9.4 + .25 * AB.rnd(k, 9), xe, z], [12, xe - .05, z]], whoC[k]); });
  // ---- the breath, and the dragon: every shot
  const mouthAt = (() => { const memo = new Map(); return te => { const key = Math.round(te * 120); if (!memo.has(key)) { dragon.pose(DP.at(te)); const m = dragon.mouthWorld(); memo.set(key, [m.x, m.y, m.z]); } return memo.get(key); }; })();
  W.mouthAt = mouthAt;
  W.streams = [{ from: mouthAt, to: ctx.BREATH_TO, t0: DP.T.breath[0], t1: DP.T.breath[1], seed: 5, speed: 34, rate: 90, spread: .07, linger: 1.0 }];
  /** Everything that is on the field whatever the lens is on. o.hog4: false leaves the fifth hoglin to the shot. */
  W.world = (s, t, { hog4 = true, command = true, riders = true, haldor = true, skipRiders = [] } = {}) => {
    hoglins(s); if (hog4 && s < 12.3) W.hog4(s);
    if (haldor) W.haldor(s); if (riders) W.riders(s, skipRiders);
    if (command && s < 9.5) W.command(s, t);
    breath.show(W.streams, s); dragon.visible = true; dragon.pose(DP.at(s));
  };
  // faces of the ones who are always there
  beat(0, 'TUSK', 'fury', { snap: true }); beat(0, 'HALDOR', 'calm', { snap: true });
  return W;
}

export function createActsA(ctx, W) {
  const { GY, B, F: P, H, G, T: TT, E, beat, scene, dragon, DP } = ctx, TOP = W.TOP, pieces = {};
  const snap = (t, list) => { for (const [who, emotion, o] of list) beat(t, who, emotion, { snap: true, ...(o ?? {}) }); };
  const ft = (id, s) => TT[id] + (s - S0[id]);   // the film's second of a shot's battle second
  const ids = (u, list) => list.map(i => `${u}:${i}`);
  const alNine = Object.keys(AL_WING), chuNine = Object.keys(CHU_WING);
  const AL_RUN = Object.fromEntries(alNine.map(n => [n, W.alRun[n]()])), CHU_RUN = Object.fromEntries(chuNine.map(n => [n, W.chuRun[n]()]));
  W.AL_RUN = AL_RUN; W.CHU_RUN = CHU_RUN;
  const wingAl = ['wingLu', 'wingQi', 'wingJin'].flatMap(u => ids(u, [0, 1, 2])), wingChu = ids('chuWing', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);

  // ================================================================== I · chuHost: the host comes on, at shin height; the dragon behind it
  { const lens = t => { const s = S0.chuHost + (t - TT.chuHost), k = clamp((t - TT.chuHost) / 2.8), xw = W.CMD[0].walk(Math.min(s, PT.chuHalt)).x;
      return cam([xw - lerp(5.2, 4.3, k), TOP + lerp(.32, .5, k), lerp(2.3, 1.5, k)], [xw + 1.2, TOP + lerp(1.75, 2.05, k), -.2], 44, lerp(-3, 0, k)); };
    snap(TT.chuHost, [['WITCH', 'contempt'], ['SH1', GRIM], ['SH2', 'fury']]);
    pieces.chuHost = { pose: (s, t) => W.world(s, t), cam: t => few(lens(t), [P.WITCH, P.SH1, P.SH2], 10), subject: [P.WITCH, P.SH1, P.SH2], behind: 1.5 }; }

  // ================================================================== I · staff: the staff set down: the host has stopped
  { const butt = s => { W.command(s, s); P.WITCH.updateMatrixWorld(true); const st = P.WITCH.props.staff; return st.localToWorld(v(0, -(st.userData.grip ?? .62), 0)); };
    ctx.setNow(TT.staff); const b = butt(PT.chuHalt + 1.2); W.staffButt = [b.x, b.y, b.z];
    const lens = t => { const k = clamp((t - TT.staff) / 1.0); return cam([b.x - 1.25 - .08 * k, TOP + .13 + .05 * k, b.z + .34], [b.x, TOP + lerp(.2, .55, smooth(.6, 1, k)), b.z - .14], 40, 5); };   // (from the west, a hand's width south of the staff's line: the staff in the middle, her boots at its left)
    ctx.events.push({ t: PT.chuHalt + .4, kind: 'land', at: [b.x, TOP, b.z], dir: [0, 0], strength: .5, n: 6, low: .2, size: .35 });
    pieces.staff = { pose: (s, t) => W.world(s, t), cam: t => CS.fewLens(lens(t), v(b.x, TOP + .3, b.z), { behind: 3, min: 2 }), subject: [P.WITCH], behind: 2, butt }; }

  // ================================================================== I · rollCall: along the alliance's right wing, at shin height
  // (ctx.rollCallSpread, opt-in (2026-12-16, the skill test's own contacts): the rank and the lens's track spread by that much about Q1's place, the pass as long:
  // at 1.5 m a board held out at a man's side was 8-11 cm in the next man's fist; none by default)
  { const RS = ctx.rollCallSpread ?? 1, zs = z => 47 + (z - 47) * RS, T0 = TT.rollCall, LEN = E.rollCall - T0, z0 = zs(38.9), z1 = zs(51.4), passAt = z => T0 + LEN * clamp((z - 2.4 - z0) / (z1 - z0));
    const BASE = { LU2: ['restStand', 'doubt'], LU1: ['shieldBrace', GRIM], LS1: ['ready', 'fury'], Q2: ['heroStand', 'notice'], Q1: ['heroStand', 'calm'], Q3: ['restStand', 'doubt'], PG2: ['hunch', 'contempt'], PG1: ['ready', 'fury'], PG3: ['heroStand', GRIM] };
    const HOST = v(50, TOP + 2.5, 30), stand = alNine.map((n, k) => { const fig = P[n], z = zs(AL_WING[n][0]), tp = passAt(z), Pp = A.posesFor(fig), sT = S0.rollCall + (tp - T0);
      const beats = n === 'LU1' ? [{ name: 'his board set', at: sT - .25, wind: Pp.ready, hit: Pp.shieldBrace, anticipation: 3, strike: 5, hold: 12, settle: 8, then: Pp.shieldBrace }]
        : n === 'PG1' ? [{ name: 'the axe shaken', at: sT - .2, wind: Pp.cheerWind, hit: A.addPose(Pp.cheer, { twist: .12 }), anticipation: 4, strike: 3, hold: 8, settle: 10, then: Pp.ready }]
        : n === 'LS1' ? [{ name: 'he rolls his shoulders', at: sT - .3, wind: A.addPose(Pp.ready, { lean: -.06, spine: -.05 }), hit: A.addPose(Pp.ready, { lean: .1, twist: .14 }), anticipation: 5, strike: 4, hold: 6, settle: 9, then: Pp.ready }] : [];
      const look = { LU2: .5, Q3: -.55, Q2: 0, PG3: .6 }[n] ?? 0;
      beat(tp - .35, n, BASE[n][1], { look: n === 'Q3' ? 'Q1' : n === 'LU2' ? 'LU1' : HOST }); beat(tp + .05, n, { LU2: 'fear', LU1: 'fury', LS1: 'shout', Q2: 'fear', Q1: GRIM, Q3: GRIM, PG2: 'fury', PG1: 'shout', PG3: 'contempt' }[n], { look: HOST, blink: false });
      return stander(ctx, fig, { mark: [-49 + .25 * Math.sin(k * 2.1), z], yaw: EAST + .12 * Math.sin(k * 1.7), base: BASE[n][0], seed: 50 + k, kinds: ['shiftFoot', 'glance', 'adjust'], carry: hasBoard(fig) ? { L: 'board', R: 'rest' } : 'R', beats,
        extra: s => ({ headYaw: look * pulse(s, sT - .9, sT - .6, sT - .1, sT + .25) }) }); });
    snap(T0, alNine.map(n => [n, BASE[n][1]]));
    W.wingStand = (s, t) => stand.forEach(g => g(s, t));
    const paw = tuskToss({ at: S0.rollCall + LEN - .22, wind: 7, strike: 4, hold: 4, back: 10, dip: .5 });
    // (the pass ends on their beast: past the last piglin the lens comes round to the hoglin that stands before the line, 4 m off, as it throws its head up)
    const base = t => { const k = clamp((t - T0) / LEN), z = lerp(z0, z1, k), w = smooth(.78, .96, k); return cam([-46.3, GY + lerp(.4, .62, k), z], [lerp(-48.95, HG4_HOME[0] + .3, w), GY + lerp(lerp(1.42, 1.5, k), 1.05, w), lerp(z + 2.4, HG4_HOME[1], w)], lerp(35, 40, w), lerp(7, 0, k)); };   // (round 02: the track is 2.7 m off the rank, was 1.75: a braced board stood 1.2 m from the lens and filled half the frame, soft. A longer lens keeps the faces their size)
    pieces.rollCall = { pose: (s, t) => { W.world(s, t, { hog4: false }); W.wingStand(s, t); W.hog4(s, W.hp4a, [paw]); }, cam: t => { const c = base(t), w = smooth(.78, .96, clamp((t - T0) / LEN)), near = v(-48.75, GY + 1.5, c.pos.z + 1.15).lerp(c.look, w), far = v(-48.9, GY + 1.5, c.pos.z + 3.9).lerp(c.look, w); return CS.fewSharp(c, [near, c.look.clone(), far], { behind: 7, soft: .9, share: .18, min: .22 }); }, subject: alNine.map(n => P[n]), hide: wingAl, behind: 2 }; }   // (round 02: sharp from the man 1.2 m ahead of the lens to the one 3.9 m ahead: the nearest figure was a soft board over half the frame. The two points travel with the lens, so the focus does not jump)

  // ================================================================== I · heroFace: the captain of Qi, mounted, before his riders
  { const HAL = P.HALDOR; snap(TT.heroFace, [['HALDOR', 'calm', { look: v(50, TOP + 2, 30) }], ['QC1', GRIM], ['QC2', 'notice'], ['QC3', 'doubt']]);
    beat(TT.heroFace + .5, 'HALDOR', 'notice', { look: v(64, TOP + 5, 0), blink: false }); beat(TT.heroFace + 1.0, 'HALDOR', GRIM, { blink: false });
    ctx.setNow(TT.heroFace); W.haldor(S0.heroFace + .3);
    const c0 = frameFor(HAL, { size: 3.0, height: 'chest', side: 'frontRight', tilt: 6, fov: 30, x: .08 }), base = pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: c0.roll }), { from: TT.heroFace, rate: .08, arc: 2 });
    pieces.heroFace = { pose: (s, t) => W.world(s, t), cam: t => CS.fewLens(base(t), headOf(HAL), { behind: 9 }), subject: [HAL], behind: 2 }; }

  // ================================================================== I · order: the staff up, held, levelled; the dragon's roar behind her
  { const T0 = TT.order, so = t => S0.order + (t - T0), tO = ft('order', W.ORD);
    snap(T0, [['WITCH', 'contempt'], ['SH1', GRIM], ['SH2', 'fury']]); beat(tO - .1, 'WITCH', 'fury', { blink: false }); beat(tO + .1, 'WITCH', 'shout', { blink: false }); beat(tO + .35, 'SH1', 'shout', { blink: false }); beat(tO + .5, 'SH2', 'shout', { blink: false });
    const lens = t => { const k = clamp((t - T0) / 1.6); return cam([44.7 + .9 * k, TOP + lerp(.38, .46, k), 2.1 - .5 * k], [49.6, TOP + lerp(1.6, 2.0, k), -.1], lerp(40, 37, k), -5); };   // (round 02: level with the terrace, 4.5 m in front of her and coming in: her host and the dragon's head and wings over it, behind her. It stood under the bank, and the bank hid everything behind her)
    const brandish = (st, s) => (st.side !== 'chu' ? 0 : smooth(W.ORD + 5 * F + .7 * AB.rnd(st.idx, 7), W.ORD + 11 * F + .7 * AB.rnd(st.idx, 7), s) * (1 - smooth(-.2, .3, s)) * (.6 + .4 * Math.abs(Math.sin(s * (2.2 + AB.rnd(st.idx, 8)) + st.idx))));
    pieces.order = { pose: (s, t) => W.world(s, t), cam: t => few(lens(t), [P.WITCH, P.SH1, P.SH2], 12), subject: [P.WITCH, P.SH1, P.SH2], behind: 1.5,
      crowd: { mod: (e, st, s) => { const b = brandish(st, s); if (b > 0) { e.brandish = b; e.expr = 'fierce'; } } } }; }

  // ================================================================== II · crest: empty ground under the bank; Chu's left wing comes over it
  { const T0 = TT.crest, five = ['C6', 'C1', 'CL1', 'C7', 'CL2'].map(n => P[n]);
    snap(T0, chuNine.map((n, k) => [n, ['fury', 'shout', GRIM, 'fury', 'contempt'][k % 5]])); for (const [k, n] of chuNine.entries()) beat(T0 + .75 + .12 * k, n, k % 2 ? 'shout' : 'fury', { blink: false });
    const lens = t => { const k = clamp((t - T0) / 2.2), pull = smooth(.14, .8, k); return cam([46.8 - 7.2 * pull, GY + lerp(.28, .5, k), 49.6 + .5 * k], [48.3 - 3.1 * pull, GY + lerp(2.35, 1.35, smooth(.2, 1, k)), lerp(47.6, 46.6, pull)], lerp(46, 42, k), lerp(-4, 0, k)); };
    for (const n of chuNine) { const [z] = CHU_WING[n]; ctx.events.push({ t: 1.5 + .45 * AB.rnd(chuNine.indexOf(n), 8), kind: 'land', at: [44.2, GY, z], dir: [-1, 0], strength: .8, n: 8, low: .3, size: .5 }); }
    pieces.crest = { pose: (s, t) => { W.world(s, t); for (const n of chuNine) CHU_RUN[n](s, t); }, cam: t => few(lens(t), five, 3), subject: five, hide: wingChu, behind: 3 }; }

  // ================================================================== II · surge: he goes, and the wing with him
  { const T0 = TT.surge, five = ['LS1', 'Q2', 'Q1', 'Q3', 'PG2'].map(n => P[n]);
    snap(T0, [['Q1', GRIM], ['Q2', 'fear'], ['Q3', GRIM], ['LS1', 'fury'], ['PG2', 'fury'], ['LU1', 'fury'], ['LU2', 'fear'], ['PG1', 'shout'], ['PG3', 'fury']]); beat(T0 + .12, 'Q1', 'shout', { blink: false }); beat(T0 + .3, 'LS1', 'shout', { blink: false }); beat(T0 + .35, 'Q3', 'fury', { blink: false });
    const lens = t => { const k = clamp((t - T0) / .7); return cam([-44.6 + .9 * k, GY + .55, 48.3], [-48.6 + 1.6 * k, GY + 1.25, 47.0], 40, 3); };
    pieces.surge = { pose: (s, t) => { W.world(s, t); for (const n of alNine) AL_RUN[n](s, t); }, cam: t => few(lens(t), five, 8), subject: five, hide: wingAl, behind: 3 }; }

  // ================================================================== II · chuRun: beside Chu's wing at the run; the lens falls behind, man after man
  { const T0 = TT.chuRun, near = ['C9', 'CL2', 'C3', 'CL1', 'C1'].map(n => P[n]);
    snap(T0, chuNine.map((n, k) => [n, ['fury', GRIM, 'shout', 'fury', 'contempt'][(k + 2) % 5]])); for (const [k, n] of chuNine.entries()) beat(T0 + .5 + .3 * k, n, k % 2 ? 'fury' : 'shout', { blink: false });
    const lens = t => { const u = t - T0, m = CHU_RUN.CL2.route(S0.chuRun + u); return cam([m.x - 5.4 + .35 * u, GY + .8 + .04 * u, m.z + 3.4], [m.x + .3, GY + 1.3, m.z - .5], 40, -10 + 2 * u); };   // (round 02: ahead of them and to their left, looking back: their faces and fronts, as reference 16; it showed backs)
    pieces.chuRun = { pose: (s, t) => { W.world(s, t); for (const n of chuNine) CHU_RUN[n](s, t); }, cam: t => few(lens(t), near, 4), subject: near, hide: wingChu, behind: 6 }; }

  // ================================================================== II · stream: a still lens in the lane; Qi's foot pass on both sides, Tusker-Khan's hoglin at arm's length
  { const T0 = TT.stream, P0 = [-37.5, GY + .42, 5.5];   // (round 02: 3.7 m from the hoglin's lane instead of 1.5: Tusker-Khan whole in the frame as he passes; 4 m nearer the start: the men on the lens sooner)
    // (it looks at the hoglin as it comes, turns with it as it passes 1.5 m off, and looks after it: the look point runs on a line 3.2 m from the lens, so the turn is never faster than 100 degrees a second)
    const lens = t => { const s = S0.stream + (t - T0), h = W.HP[1].at(s), k = smooth(-6, 6, h.x - P0[0]); return cam(P0, [h.x + .7, GY + lerp(1.75, 1.5, k), P0[2] - 3.7], 50, lerp(4, -3, k)); };
    beat(TT.stream, 'TUSK', 'fury', { snap: true }); beat(TT.stream + 1.2, 'TUSK', 'shout', { blink: false });
    pieces.stream = { pose: (s, t) => W.world(s, t), cam: t => { const c = lens(t); return few(c, [P.TUSK], 2.5); }, big: true, lensClear: 1.8, subject: [P.TUSK] }; }

  // ================================================================== II · chuDragon: before Chu's centre, at the run; the dragon runs behind it
  { const T0 = TT.chuDragon, three = [P.WITCH, P.SH1, P.SH2], band = t => { const w = W.CMD[0].run.route(S0.chuDragon + (t - T0)); return { x: w.x, z: w.z }; };
    snap(T0, [['WITCH', 'fury'], ['SH1', 'shout'], ['SH2', 'fury']]); beat(T0 + .8, 'WITCH', 'shout', { blink: false }); beat(T0 + 1.2, 'SH2', 'shout', { blink: false });
    const tc = travelCam(band, { side: -1, dist: 1.6, height: .55, ground: GY, lookUp: 2.9, ahead: 9.5, gain: -.3, aim: 1, fov: 31, from: T0, tilt: 3 });
    pieces.chuDragon = { pose: (s, t) => W.world(s, t), cam: t => few(tc(t), three, 2.5), subject: three, behind: 1 }; }

  // ================================================================== II · hoglinOver: the lens comes down among Jin's piglins; a hoglin passes at arm's length and lowers its tusks
  { const T0 = TT.hoglinOver, LEN = E.hoglinOver - T0, sEnd = S0.hoglinOver + LEN, REACH = 1.5 * HOG_SIZE;
    // (round 02, reference 19: the beast runs OVER the lens and its belly is the cut. The lens lands on the lane of the hoglin that is nearest the old place, where its snout is on the shot's last frame.)
    const hk = [0, 2, 3].map(k => ({ k, h: W.HP[k].at(sEnd - .3) })).sort((a, b) => Math.hypot(a.h.x + 7, a.h.z - 29.2) - Math.hypot(b.h.x + 7, b.h.z - 29.2))[0].k, hp = W.HP[hk], hE = hp.at(sEnd - 1e-3), hB = hp.at(sEnd - .25);
    const dir = [hE.x - hB.x, hE.z - hB.z], dl = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / dl, uz = dir[1] / dl, L1 = [hE.x + ux * (REACH - .35), hE.z + uz * (REACH - .35)], hAt = t => hp.at(S0.hoglinOver + (t - T0));
    const fl = CS.flight([
      { t: T0, pos: [L1[0] + 3.4, GY + 6.4, L1[1] + 3.6], look: [L1[0] - ux * 13, GY + 1.2, L1[1] - uz * 13], fov: 46, roll: 5 },
      { t: T0 + LEN - 1.5, pos: [L1[0] + .8, GY + 1.5, L1[1] + .8], look: [L1[0] - ux * 9, GY + 1.3, L1[1] - uz * 9], fov: 46, roll: 2 },
      { t: T0 + LEN - .7, pos: [L1[0], GY + .36, L1[1]], look: [L1[0] - ux * 6, GY + 1.1, L1[1] - uz * 6], fov: 46, roll: 0 },
      { t: T0 + LEN, pos: [L1[0], GY + .3, L1[1]], look: [L1[0] - ux * 2.2, GY + 1.5, L1[1] - uz * 2.2], fov: 46, roll: -3 }]);
    W.hogOver = { k: hk, lens: L1 };
    pieces.hoglinOver = { pose: (s, t) => W.world(s, t), cam: t => { const c = fl(t), h = hAt(t); return CS.fewLens(c, v(h.x + ux * REACH * .5, GY + 1.1, h.z + uz * REACH * .5), { behind: 2.5, min: 1.2 }); }, big: true, lensClear: 2.6, subject: [G['HG' + hk]] }; }

  // ================================================================== II · chuLift: side-front on the witch inside Chu's run; behind her the dragon takes wing
  { const T0 = TT.chuLift, three = [P.WITCH, P.SH1, P.SH2];
    snap(T0, [['WITCH', 'fury'], ['SH1', 'fury'], ['SH2', 'shout']]);
    beat(T0 + 1.3, 'WITCH', 'shout', { blink: false });
    const lens = t => { const s = S0.chuLift + (t - T0), w = W.CMD[0].run.route(s), k = clamp((t - T0) / 2.2), d = DP.at(s), up = smooth(S0.chuLift + .2, S0.chuLift + 1.7, s);
      return cam([w.x - 3.3 + .5 * k, GY + lerp(.95, .7, k), 3.5 - .3 * k], [lerp(w.x + 1.2, d.x, .3 * up), lerp(GY + 2.0, d.y + d.up, .5 * up), lerp(-.4, d.z, .3)], 46, lerp(-5, -11, k)); };
    pieces.chuLift = { pose: (s, t) => W.world(s, t), cam: t => few(lens(t), three, 40), subject: three, behind: 1, lensClear: 2.2 }; }

  // ================================================================== II · cavalry: Qi's horse at the gallop, the captain at its head
  { const T0 = TT.cavalry, four = [P.HALDOR, P.QC1, P.QC2, P.QC3], band = t => { const h = W.HALP.sample ? W.HALP.sample(S0.cavalry + (t - T0)) : W.HALP.at(S0.cavalry + (t - T0)); return { x: h.x, z: h.z }; };
    snap(T0, [['HALDOR', 'fury'], ['QC1', 'shout'], ['QC2', 'fury'], ['QC3', GRIM]]); beat(T0 + .6, 'HALDOR', 'shout', { blink: false }); beat(T0 + 1.1, 'QC3', 'shout', { blink: false });
    const tc = travelCam(band, { side: 1, dist: 3.4, height: .75, ground: GY, lookUp: 2.2, ahead: 9.5, gain: -1.2, aim: 1, fov: 36, from: T0, tilt: -4 });
    pieces.cavalry = { pose: (s, t) => W.world(s, t), cam: t => few(tc(t), four, 4), subject: four, behind: 2 }; }

  // ================================================================== II · aerial: from above, the gap closes; the dragon over its host
  { const T0 = TT.aerial, LEN = E.aerial - T0;
    // (round 02: it was a diagram from 34 m up. Now from the south end of the front, 9 m up, looking north along the gap: Qi's host on the left, Chu's on the right, the gap between them closing, Qi's horse under the lens, the dragon whole over the far end)
    const wide = t => { const k = clamp((t - T0) / LEN), s = S0.aerial + (t - T0), gx = (W.AL_RUN.Q1.route(s).x + W.CHU_RUN.C1.route(s).x) / 2;
      return cam([gx + lerp(-3.5, 1.5, k), GY + lerp(9.5, 8, k), lerp(72, 67, k)], [gx + lerp(1, 0, k), GY + lerp(2.6, 2.2, k), 36], 44, lerp(-1.5, 1.5, k)); };
    pieces.aerial = { pose: (s, t) => W.world(s, t), cam: t => CS.deepLens(wide(t), v(2, GY + 1, 40), 9), big: true, subject: [] }; }

  return { pieces };
}
