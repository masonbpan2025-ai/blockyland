// R04 · plan `volleyLands` · 48 frames · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md R04).
// Model: ARCHERY S4 rain (low and oblique to men under boards; shafts slam into the boards, others into the ground; the
// men crouch deeper).
const WHO = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const MARK = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const FUP = { RF9: 2, RF8: 6, RF7: 0, RF6: 4, RF5: 8 };
const ID = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const WAY = [0.9994, 0.035];
const PI = Math.PI;

export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  hide() { return ID; },
  setup(ctx) {
    const A = ctx.A, S = ctx.S, P0 = ctx.PT, st = { impacts: [], q: {}, idle: {}, base: {}, high: {}, aimed: {}, fUp: FUP };
    const H = { headPitch: .15, twist: .18, headYaw: .26 };
    const baseOf = (id) => {
      const P = A.posesFor(ctx.cast[id]);
      if (id === 'RF9') return A.blendPose(P.restStand, P.shieldBrace, .5, ctx.cast[id]);
      if (id === 'RF8') return A.blendPose(P.crouchReady, P.shieldBrace, .55, ctx.cast[id]);
      if (id === 'RF7') return A.blendPose(P.ready, P.shieldBrace, .6, ctx.cast[id]);
      if (id === 'RF6') return A.blendPose(P.heroStand, P.shieldBrace, .45, ctx.cast[id]);
      return P.shieldBrace;
    };
    const highOf = (id) => {
      const P = A.posesFor(ctx.cast[id]);
      if (id === 'RF9') return A.blendPose(P.ready, P.shieldHigh, .85, ctx.cast[id]);
      if (id === 'RF8') return A.blendPose(P.heroStand, P.shieldHigh, .8, ctx.cast[id]);
      if (id === 'RF7') return A.blendPose(P.crouchReady, P.shieldHigh, .75, ctx.cast[id]);
      if (id === 'RF6') return P.shieldHigh;
      return A.blendPose(P.shieldHigh, P.shieldCrush, .5, ctx.cast[id]);
    };
    for (const id of WHO) st.base[id] = baseOf(id), st.high[id] = highOf(id);
    for (const id of WHO) {
      const fig = ctx.cast[id], P = A.posesFor(fig);
      st.aimed[id] = S.aimBoard(fig, A.addPose(st.high[id], H), { side: 'L', normal: [0, .92, .39], up: [0, 1, 0] });
      st.P = st.P ?? {}; st.P[id] = P;
    }
    st.idle = A.lineup(5, 3, {
      bases: WHO.map(id => st.base[id]),
      kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]],
      carry: WHO.map(() => ({ L: 'board', R: 'rest' })),
    });
    // the pose keys of a man at shot frame f (no place: stand() resolves them)
    st.q = {};
    function qOf(id, f, s) {
      const fig = ctx.cast[id], P = st.P[id], k = ctx.smooth(FUP[id], FUP[id] + 8, f);
      let q = A.blendPose(st.idle[WHO.indexOf(id)](s), st.aimed[id], k, fig);
      if (id === 'RF5' && f >= 20) {
        const open = ctx.smooth(20, 25, f);
        q = A.addPose(q, { twist: -.15 * open, headPitch: .14 * open });
        for (const hit of st.hits.RF5 ?? []) { const u = s - hit; if (u >= 0) q = A.addPose(q, { lean: -.12 * Math.exp(-7 * u), headPitch: -.2 * Math.exp(-7 * u) }); }
      }
      if (id === 'RF6') {
        const turn = ctx.smooth(30, 34, f), crouch = .8 * ctx.smooth(33, 39, f);
        q = A.addPose(q, { headYaw: .75 * turn, twist: .2 * turn });
        const tgt = { ...q, legL: P.shieldCrush.legL, legR: P.shieldCrush.legR, kneeL: P.shieldCrush.kneeL, kneeR: P.shieldCrush.kneeR, footL: P.shieldCrush.footL, footR: P.shieldCrush.footR, hips: P.shieldCrush.hips };
        q = A.blendPose(q, tgt, crouch, fig);
      }
      if (id === 'RF7') {
        const c = .9 * ctx.smooth(40, 47, f);
        const tgt7 = { ...q, legL: P.shieldCrush.legL, legR: P.shieldCrush.legR, kneeL: P.shieldCrush.kneeL, kneeR: P.shieldCrush.kneeR, footL: P.shieldCrush.footL, footR: P.shieldCrush.footR, hips: P.shieldCrush.hips };
        q = A.blendPose(q, tgt7, c, fig);
        q = A.addPose(q, { headYaw: -.22 * c, headPitch: .18 * c });
      }
      // a shaft into his board jolts him for 0.6 s, and each man's own hits ride on his pose
      for (const hit of st.hits[id] ?? []) { const u = s - hit; if (u >= 0) { const e = Math.exp(-7 * u); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); } }
      return q;
    }
    st.qOf = qOf;
    st.hits = {};
    // RF5's fold: from his pose on f25, where he stands, along the arrow's way
    st.fall = A.collapse(ctx.cast.RF5, { at: 14.3667, kind: 'back', from: qOf('RF5', 25, 14.3667 - 1 / 30), mark: { x: MARK.RF5[0], z: MARK.RF5[1], yaw: ctx.yawOf(270), y: ctx.GY }, dir: [.75, .66], ground: ctx.GY });
    // the shafts: each posed at the frame before it lands, its point where the board / the chest / the snow is
    const downAt = f => Math.PI / 4 + .025 * Math.sin(f * 1.7);
    const dOf = (down) => new ctx.T.Vector3(WAY[0] * Math.cos(down), -Math.sin(down), WAY[1] * Math.cos(down)).normalize();
    const addShaft = (f, into, off) => {
      const th = 13.50 + f / 30, down = downAt(f);
      let tip, part = null, kind = 'snow';
      ctx.posedAt(f - 1, st);
      if (into === 'board') {
        const board = ctx.cast[off].props.shield; board.updateWorldMatrix(true, false);
        const kth = (st.nBoard[off] = (st.nBoard[off] ?? -1) + 1);
        const [ox, oz] = [[-.11, .19], [.13, -.16], [.02, .02]][Math.min(kth, 2)];
        tip = board.localToWorld(ctx.v(ox, -0.185, oz)).addScaledVector(dOf(down), .035);
        part = board; kind = 'board';
        (st.hits[off] ??= []).push(th);
      } else if (into === 'chest') {
        const chest = ctx.cast.RF5.chest, depth = ctx.cast.RF5.spec.torso.size[2];
        chest.updateWorldMatrix(true, false);
        tip = chest.localToWorld(ctx.v(-.06, .34, -depth / 2)).addScaledVector(dOf(down), .07);
        part = chest; kind = 'body';
      } else {
        const [x, z] = ctx.mark([12.2, 30.7], 222)(off[0], off[1]);
        tip = ctx.v(x, ctx.GY - .12, z);
      }
      ctx.shaft({ th, tip, way: WAY, down, kind, part });
      st.impacts.push({ t: th, weight: into === 'chest' ? 2 : 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: into === 'chest' ? 'hit' : 'block' });
    };
    st.nBoard = {};
    const TABLE = [[10, 'board', 'RF7'], [12, 'snow', [-1.6, -1.0]], [14, 'board', 'RF9'], [17, 'board', 'RF6'], [19, 'snow', [0.6, -1.6]],
      [21, 'board', 'RF8'], [24, 'board', 'RF7'], [26, 'chest', null], [29, 'snow', [1.9, -0.8]], [31, 'board', 'RF9'],
      [34, 'board', 'RF6'], [38, 'snow', [-0.4, -2.0]], [41, 'snow', [3.0, 0.9]]];
    for (const [f, kind, off] of TABLE) addShaft(f, kind, off);
    // the five's own marks under the engine's arrows: the scripted shaft replaces them
    const nearFive = (to) => to && WHO.some(id => Math.hypot(to[0] - MARK[id][0], to[2] - MARK[id][1]) < 1.8);
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (ID.includes(a.who) || nearFive(a.to)));
    // the lens: a low push at the boards, a kick on every shaft; the four standing get the few's own stop from f40
    st.baseCam = t => {
      const u = (t - 13.50) / (48 / 30), L = ctx.lerp;
      return { pos: ctx.v(L(8.08, 8.40, u), ctx.GY + 1.42, L(35.92, 35.58, u)), look: ctx.v(12.20, ctx.GY + 1.00, 30.70), fov: 42, roll: 0 };
    };
    st.imp = ctx.CAM.impactCam(st.baseCam, st.impacts);
    return st;
  },
  cam(ctx, f, t, st) {
    if (f >= 26) return ctx.fewLens(st.imp, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return st.imp(t);
  },
  pose(ctx, f, s, st) {
    for (const id of WHO) {
      const [x, z] = MARK[id];
      if (id === 'RF5') {
        const q = f < 26 ? st.qOf('RF5', f, s) : st.fall(Math.min(s, st.fall.flat));
        ctx.cast.RF5.props.weapon.visible = f < 30;
        ctx.stand('RF5', { x, z, yaw: ctx.yawOf(270), y: ctx.GY }, q, s);
      } else {
        let xx = x, zz = z;
        if (id === 'RF8') { const k = ctx.smooth(33, 40, f); xx += .38 * k; zz += .1 * k; }
        ctx.cast[id].props.weapon.visible = true;
        ctx.stand(id, { x: xx, z: zz, yaw: ctx.yawOf(270), y: ctx.GY }, st.qOf(id, f, s), s);
      }
    }
  },
  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', look: [2, 3 + 12, 30], snap: true, blink: false },
    { f: 18, who: 'RF5', emotion: 'notice', blink: false },
    { f: 26, who: 'RF5', emotion: 'surprise', look: null, snap: true, blink: false },
    { f: 28, who: 'RF5', emotion: 'pain', blink: false },
    { f: 42, who: 'RF5', emotion: 'asleep', blink: false },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true, blink: false },
    { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5', blink: false },
    { f: 38, who: 'RF6', emotion: 'fear', blink: false },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true, blink: false },
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 3 + 1.6, 30], blink: false },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true, blink: false },
    { f: 30, who: 'RF8', emotion: 'fear', blink: false },
    { f: 0, who: 'RF9', emotion: 'fury', look: [2, 3 + 12, 30], snap: true, blink: false },
    { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5', blink: false },
  ],
};
