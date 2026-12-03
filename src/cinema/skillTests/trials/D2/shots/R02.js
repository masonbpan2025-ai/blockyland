// R02 · plan `order` · 60 frames · five filling the frame, an order (model: BODY_ACTING S1-S3; CROWD_SHOTS S3).
// Haldor on his white horse raises his golden sword to the sky (f18-f31), four guards answer on four frames (f26, f30,
// f35, f41) in four different ways, then the blade comes down and levels dead straight at the raiders (f45-f47).
import { project, worldOf } from '../c1-project.js';

/** Straight between keys at an even rate: keys [[f, [x, y, z]], ...] sorted by f. */
const keyed = (keys, f) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) {
    const k = (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
    return keys[i - 1][1].map((a, j) => a + (keys[i][1][j] - a) * k);
  }
  return keys[keys.length - 1][1];
};

// the lens: a truck to screen right and a small push on the band (y written GY + h)
const POS = [[0, [-20.13, 0.55, 5.16]], [59, [-20.15, 0.55, 4.86]]];
const LOOK = [[0, [-27.10, 2.5, -0.57]], [59, [-26.96, 2.5, -0.76]]];
/** The base lens (HARNESS_API section 2): the fix's checks read their points through it. */
const baseCam = (ctx, f) => {
  const p = keyed(POS, f), l = keyed(LOOK, f);
  return { pos: ctx.v(p[0], ctx.GY + p[1], p[2]), look: ctx.v(l[0], ctx.GY + l[1], l[2]), fov: 40, roll: 0 };
};

export default {
  id: 'R02',
  figs: ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'],
  focus: { behind: 9 },
  setup(ctx) {
    const A = ctx.A, GY = ctx.GY, planAt = ctx.shot.planAt;
    const fig = ctx.cast.HALDOR;

    // ---- Haldor's arm, five poses, each spread over the body it names
    const LOW = { lean: 0, ...A.reach(fig, { lean: 0 }, { side: 'R', toward: [.34, -.82, -.42], extend: .94, blade: [.12, -.4, -.9] }) };
    const WIND = { lean: .03, twist: -.12, ...A.cockArm(fig, { lean: .03, twist: -.12 }, [.25, .85, .35], { from: [.5, -.72, -.5], extend: .72 }) };
    const UP = { lean: -.05, twist: .06, ...A.reach(fig, { lean: -.05, twist: .06 }, { side: 'R', toward: [.22, 1, .12], extend: 1, blade: 'arm' }) };
    const ROUND = { lean: 0, twist: .1, ...A.reach(fig, { lean: 0, twist: .1 }, { side: 'R', toward: [.8, .3, .35], extend: .96, blade: 'arm' }) };
    // ---- LEVEL is solved on the posed cast, IN THE PICTURE (fix 2): a blade level in the world still climbs in this
    // low, south-east lens, so the try is chosen for the angle it draws, its fist clear of the face, its point in frame.
    const lean = .12;
    let LEVEL = { lean, twist: .08, ...A.pointArm(fig, { lean, twist: .08 }, [.04, .03, 1]) };
    const circling = Array.isArray(UP.armR) && UP.armR.length >= 2;
    if (!circling) ctx.log(`UP.armR is not a 2-array: ${JSON.stringify(UP.armR)} (the point's circle skipped)`);
    const circle = (s) => {
      if (!circling) return UP;
      const u = s - 4.3333;
      return { ...UP, armR: [UP.armR[0] + .02 * Math.sin(14 * u), UP.armR[1] + .02 * Math.cos(14 * u)] };
    };
    const armAt = (f, s) => {
      if (f < 7) return LOW;
      if (f < 15) return A.blendPose(LOW, WIND, ctx.smooth(7, 15, f), fig, true);
      if (f < 18) { const u = (f - 15) / 3, k = 1 - (1 - u) ** 2; return A.blendPose(WIND, UP, k, fig, true); }
      if (f < 31) return circle(s);
      if (f < 39) return A.blendPose(UP, ROUND, ctx.smooth(31, 39, f), fig, true);
      if (f < 44) return ROUND;
      if (f < 47) { const u = (f - 44) / 3, k = 1 - (1 - u) ** 2; return A.blendPose(ROUND, LEVEL, k, fig, true); }
      return LEVEL;
    };

    // ---- the four guards: one act each, the answer on its own frame
    const MARKS = { QF1: [-28.77, 2.16], QF2: [-28.45, 0.92], QF3: [-25.60, -1.90], QF4: [-25.00, -3.10] };
    const acts = {};
    for (let k = 1; k <= 4; k++) {
      const name = `QF${k}`, g = ctx.cast[name], P = A.posesFor(g);
      const UPg = (base, out) => ({ ...base, ...A.reach(g, base, { side: 'R', toward: [out, 1, .14], extend: 1, blade: 'arm' }) });
      let base, kinds, fb, wind, hit, over;
      if (k === 1) {
        base = A.addPose(P.heroStand, { hips: [0, 0, -.02] }); kinds = ['glance', 'shiftFoot']; fb = 30; wind = P.ready;
        hit = { ...UPg(P.commandRaise, .16), armL: P.shieldHigh.armL, elbowL: P.shieldHigh.elbowL, wristL: P.shieldHigh.wristL };
        over = { hold: 30 };
      } else if (k === 2) {
        base = P.shieldBrace; kinds = ['hitch', 'shiftFoot']; fb = 35; wind = P.shieldBrace;
        hit = UPg(P.heroStand, .16);
        over = { anticipation: 7, hold: 9, then: { ...P.ready, ...A.carryArm(g, P.ready, 'guard') } };
      } else if (k === 3) {
        base = P.shoulderArms; kinds = ['reseat', 'glance']; fb = 26; wind = P.shoulderArms;
        hit = UPg(P.commandRaise, .28);
        over = { hold: 12, then: { ...P.challenge, headYaw: -.1 } };
      } else {
        base = P.crouchReady; kinds = ['lookDown', 'adjust']; fb = 41; wind = P.crouchReady;
        hit = UPg(P.heroStand, .2);
        over = { anticipation: 7, hold: 8, settle: 6, then: P.heroStand };
      }
      const beat = { at: planAt + fb / 30, wind, hit, anticipation: 5, top: 1, strike: 3, hold: 10, settle: 12, show: false, ...over };
      const idle = A.idle(31 + 7 * k, { base, kinds, energy: .7, carry: 'R' });
      acts[name] = A.act(g, { base: idle, beats: [beat] });
    }
    const st = { armAt, acts, MARKS };

    // ---- the LEVEL solve (fix 2): a small grid search in the PICTURE. A blade level in the world still climbs
    // 35 deg in this low, south-east lens, so each try is posed at f52 and read through the base lens: the blade's
    // angle `ang`, the fist's picture x against his face's, and how far right the point reaches.
    const levelFor = (b, e) => {
      const phi = (b - 90) * Math.PI / 180, el = e * Math.PI / 180;
      const d = [Math.sin(phi) * Math.cos(el), Math.sin(el), Math.cos(phi) * Math.cos(el)];
      const body = { lean, twist: .08 + Math.max(0, 90 - b) * .006 };
      return { ...body, ...A.pointArm(fig, body, d) };
    };
    const measures = (f) => {
      const cam = baseCam(ctx, f);
      const F = project(ctx, cam, worldOf(ctx, fig.props.weapon));
      const P = project(ctx, cam, worldOf(ctx, fig.props.tip));
      const H = project(ctx, cam, ctx.headOf('HALDOR'));
      const ang = Math.atan2(P[1] - F[1], P[0] - F[0]) * 180 / Math.PI;
      return { ang, F, P, H, gap: F[0] - H[0] };
    };
    const B = [60, 65, 70, 75, 80, 85, 90], E = [-18, -14, -10, -6, -2, 2];
    const tries = [];
    for (const b of B) for (const e of E) {
      const level = levelFor(b, e);
      LEVEL = level; ctx.posedAt(52, st);
      const q = measures(52);
      tries.push({ b, e, level, ...q });
      ctx.log('R02 level2 try', b, e, +q.ang.toFixed(1),
        'F', q.F.map(n => +n.toFixed(3)), 'H', q.H.map(n => +n.toFixed(3)), 'P', q.P.map(n => +n.toFixed(3)));
    }
    // the fist clear of the face and the point in frame first; then the blade's angle in the picture decides.
    const clear = tries.filter(q => q.gap >= 0.06 && q.P[0] <= 0.85);
    const gapOK = tries.filter(q => q.gap >= 0.06);
    const cost = gapOK.length || clear.length ? q => Math.abs(q.ang) : q => Math.abs(q.ang) + 100 * Math.max(0, 0.06 - q.gap);
    const pool = clear.length ? clear : gapOK.length ? gapOK : tries;
    const pick = pool.reduce((best, q) => (cost(q) < cost(best) ? q : best), pool[0]);
    LEVEL = pick.level; ctx.posedAt(52, st);
    const kept = measures(52);
    ctx.log('R02 level2', pick.b, pick.e, +kept.ang.toFixed(1),
      'F', kept.F.map(n => +n.toFixed(3)), 'H', kept.H.map(n => +n.toFixed(3)), 'P', kept.P.map(n => +n.toFixed(3)),
      'gap', +kept.gap.toFixed(3));
    for (const f of [47, 58]) {
      ctx.posedAt(f, st);
      const q = measures(f);
      ctx.log(`R02 level2 f${f}`, 'ang', +q.ang.toFixed(1), 'F.x - H.x', +q.gap.toFixed(3));
    }

    // ---- fix 1.2: QF3 clear of the horse's head, QF4 beside him, five heads inside, the raised tip inside
    const HEAD = ['HALDOR', 'QF1', 'QF2', 'QF3', 'QF4'];
    const guardCheck = (tag) => {
      let q3ok = true, q4ok = true, headsOK = true, tipOK = true;
      for (const f of [0, 20, 45, 52, 59]) {
        ctx.posedAt(f, st);
        const cam = baseCam(ctx, f), hx = project(ctx, cam, worldOf(ctx, ctx.horse.HALDOR.head))[0], xs = {};
        for (const n of HEAD) xs[n] = project(ctx, cam, ctx.headOf(n))[0];
        if (!(xs.QF3 >= hx + 0.13)) q3ok = false;
        if (!(xs.QF4 >= xs.QF3 + 0.15 && xs.QF4 <= 0.85)) q4ok = false;
        for (const n of HEAD) if (!(Math.abs(xs[n]) <= 0.85)) headsOK = false;
        ctx.log(`R02 guards ${tag} f${f}`, 'horse', +hx.toFixed(3), HEAD.map(n => `${n} ${+xs[n].toFixed(3)}`).join(' '));
      }
      for (const f of [20, 25, 30]) {
        ctx.posedAt(f, st);
        const y = project(ctx, baseCam(ctx, f), worldOf(ctx, fig.props.tip))[1];
        if (!(y <= 0.86)) tipOK = false;
        ctx.log(`R02 raised tip f${f}`, 'y', +y.toFixed(3));
      }
      return { q3ok, q4ok, headsOK, tipOK };
    };
    let g = guardCheck(0);
    for (let k = 1; k <= 3 && !g.q3ok; k++) {
      MARKS.QF3 = [MARKS.QF3[0] + .4, MARKS.QF3[1] - .4];
      MARKS.QF4 = [MARKS.QF4[0] + .4, MARKS.QF4[1] - .4];
      ctx.log('R02 guards: QF3/QF4 moved 0.4 m east and north to', MARKS.QF3.map(x => +x.toFixed(2)), MARKS.QF4.map(x => +x.toFixed(2)));
      g = guardCheck(k);
    }
    ctx.log('R02 guards result', g);
    return st;
  },
  cam(ctx, f) {
    return baseCam(ctx, f);
  },
  pose(ctx, f, s, st) {
    ctx.rideHaldor(s, st.armAt(f, s));
    // the horse's head tosses once over the order (the ride sets the neck every frame, so this does not build up)
    if (f >= 22 && f <= 30) ctx.horse.HALDOR.neck.rotation.x += -0.15 * Math.sin(Math.PI * (f - 22) / 8);
    for (let k = 1; k <= 4; k++) {
      const name = `QF${k}`, [x, z] = st.MARKS[name];
      ctx.stand(name, { x, z, yaw: ctx.yawOf(90) }, st.acts[name](s), s);
    }
  },
  faces: [
    // HALDOR: the order up, held, then levelled
    { f: 0, who: 'HALDOR', emotion: 'resolve', snap: true },
    { f: 12, who: 'HALDOR', emotion: 'fury' },
    { f: 18, who: 'HALDOR', emotion: 'shout', blink: false },
    { f: 35, who: 'HALDOR', emotion: 'fury' },
    { f: 44, who: 'HALDOR', emotion: 'shout', look: [12, 4.6, 0] },
    // QF1
    { f: 0, who: 'QF1', emotion: 'notice', look: 'HALDOR', snap: true },
    { f: 26, who: 'QF1', emotion: 'fury' },
    { f: 31, who: 'QF1', emotion: 'shout' },
    { f: 45, who: 'QF1', emotion: 'resolve', look: [12, 4.6, 0] },
    // QF2
    { f: 0, who: 'QF2', emotion: 'resolve', look: [12, 4.6, 0], snap: true },
    { f: 24, who: 'QF2', emotion: 'resolve', look: 'HALDOR' },
    { f: 35, who: 'QF2', emotion: 'shout' },
    { f: 50, who: 'QF2', emotion: 'fury', look: [12, 4.6, 0] },
    // QF3
    { f: 0, who: 'QF3', emotion: 'notice', look: 'HALDOR', snap: true },
    { f: 22, who: 'QF3', emotion: 'notice', look: [12, 4.6, 0] },
    { f: 24, who: 'QF3', emotion: 'shout' },
    { f: 39, who: 'QF3', emotion: 'fury' },
    // QF4
    { f: 0, who: 'QF4', emotion: 'doubt', snap: true },
    { f: 27, who: 'QF4', emotion: 'notice', look: 'HALDOR' },
    { f: 41, who: 'QF4', emotion: 'resolve', look: [12, 4.6, 0] },
    { f: 48, who: 'QF4', emotion: 'shout' },
  ],
};
