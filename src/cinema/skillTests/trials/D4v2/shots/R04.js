// R04 · plan `volleyLands` · 48 frames · the volley comes down on five raiders under their boards (BENCH_ANNOTATED.md R04).
// ARCHERY S4 `rain`: the five under their boards (raised over 8 frames from f0-f8), twelve scripted shafts (into boards,
// into RF5's chest on f26, into the snow), the lens the plan's keys with its v2 pull-back and the few's own lens from f27.
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const WHO = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];
const AT = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const UP_F = { RF9: 0, RF8: 6, RF7: 0, RF6: 4, RF5: 8 };   // the plan's board frames (RF7 f0, RF9 f2, RF6 f4, RF8 f6, RF5 f8) -> the order below
const SHAFTS = [
  { f: 10, who: 'RF7', n: 0 }, { f: 14, who: 'RF9', n: 0 }, { f: 17, who: 'RF6', n: 0 }, { f: 21, who: 'RF8', n: 0 },
  { f: 24, who: 'RF7', n: 1 }, { f: 31, who: 'RF9', n: 1 }, { f: 34, who: 'RF6', n: 1 },
  { f: 12, snow: [-1.6, -1.0] }, { f: 19, snow: [0.6, -1.6] }, { f: 29, snow: [1.9, -0.8] }, { f: 38, snow: [-0.4, -2.0] }, { f: 41, snow: [3.0, 0.9] },
  { f: 26, chest: true },
];
const OFF = [[-.11, .19], [.13, -.16], [.02, .02]];
const DOWN = Math.PI / 4, WAY = [.9994, .035];
export default {
  id: 'R04', figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'], focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' }, look: { expose: true },
  hide() { return FIVE; },

  setup(ctx) {
    const A = ctx.A, S = ctx.S, v = ctx.v, P = {};
    const fig = n => ctx.cast[n];
    for (const n of WHO) P[n] = A.posesFor(fig(n));
    // the board's aim (the face up 58 degrees and toward the arrows' source in the west)
    const aimOpts = { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] };
    const high = {
      RF9: A.blendPose(P.RF9.ready, P.RF9.shieldHigh, .85, fig('RF9')),
      RF8: A.blendPose(P.RF8.heroStand, P.RF8.shieldHigh, .8, fig('RF8')),
      RF7: A.blendPose(P.RF7.crouchReady, P.RF7.shieldHigh, .75, fig('RF7')),
      RF6: P.RF6.shieldHigh,
      RF5: P.RF5.shieldHigh,
    };
    const base = {
      RF9: A.blendPose(P.RF9.restStand, P.RF9.shieldBrace, .5, fig('RF9')),
      RF8: A.blendPose(P.RF8.crouchReady, P.RF8.shieldBrace, .55, fig('RF8')),
      RF7: A.blendPose(P.RF7.ready, P.RF7.shieldBrace, .6, fig('RF7')),
      RF6: A.blendPose(P.RF6.heroStand, P.RF6.shieldBrace, .45, fig('RF6')),
      RF5: P.RF5.shieldBrace,
    };
    const TW = [.12, .24, .06, .30, .18], HY = [.24, .14, .30, .20, .22], HP = [.04, .10, .0, .08, .06];
    const CARRIES = ['hip', 'low', 'hip', 'low', 'hip'];
    const aimed = {};
    for (let i = 0; i < WHO.length; i++) {
      const n = WHO[i], f = fig(n);
      const lifted = { ...A.carryArm(f, high[n], CARRIES[i]), ...A.reach(f, high[n], { side: 'L', toward: [-.10, .99, .05], extend: .98, blade: null }) };
      aimed[n] = S.aimBoard(f, A.addPose(lifted, { headPitch: HP[i], twist: TW[i], headYaw: HY[i] }), { ...aimOpts, normal: [-.10, .90, .42] });
    }
    // the two crouches pre-solved on the crouched torso, so the board stays overhead above the eyes
    const mkCrouch = (n, hipsZ, lean, headYaw) => {
      const f = fig(n), b = { ...A.carryArm(f, P[n].shieldCrush, 'low'), hips: [0, -.04, hipsZ], lean, spine: .10, headPitch: .08, headYaw };
      const up = { ...b, ...A.reach(f, b, { side: 'L', toward: [-.10, .99, .05], extend: .98, blade: null }) };
      return S.aimBoard(f, up, { side: 'L', normal: [-.10, .90, .42], up: [0, 1, 0] });
    };
    const crouch6 = mkCrouch('RF6', .34, .10, .45);
    const crouch7 = mkCrouch('RF7', .52, .14, .22);
    const idles = A.lineup(5, 3, {
      bases: WHO.map(n => base[n]),
      kinds: [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']],
      arms: [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]],
      carry: WHO.map(() => ({ L: 'board', R: 'rest' })),
    });
    const mk = n => ({ x: AT[n][0], z: AT[n][1], yaw: ctx.yawOf(270), y: ctx.GY });
    const fUp = { RF7: 0, RF9: 2, RF6: 4, RF8: 6, RF5: 8 };
    // a man's standing pose at a frame (the idles and the boards up, no hits yet)
    const standing = (n, f, s) => A.blendPose(idles[WHO.indexOf(n)](s), aimed[n], ctx.smooth(fUp[n], fUp[n] + 8, f));
    // RF5's fold where he stood (from his pose on f25, along the blow's way)
    const col = A.collapse(fig('RF5'), { at: 14.3667, kind: 'back', from: () => standing('RF5', 25, 14.3667),
      mark: mk('RF5'), dir: [.62, -.78], ground: ctx.GY });

    const st = { P, high, base, aimed, idles, standing, col, fUp, mk, shafts: [], impacts: [], crouch6, crouch7 };
    // the shafts: each placed on the frame before it lands (the boards posed there)
    const dirOf = (way, down) => v(way[0] * Math.cos(down), -Math.sin(down), way[1] * Math.cos(down)).normalize();
    for (const sdef of SHAFTS) {
      const f = sdef.f;
      if (f < ctx.shot.frames + 1) {
        if (sdef.who) {
          ctx.posedAt(f - 1, st);
          // his board, as the aim put it: the shield's own face point
          const board = fig(sdef.who).props.shield;
          const off = OFF[Math.min(sdef.n, OFF.length - 1)], d = dirOf(WAY, DOWN);
          const tip = board.localToWorld(v(off[0], -.185, off[1])).addScaledVector(d, .035);
          ctx.shaft({ th: ctx.shot.planAt + f / 30, tip, way: WAY, down: DOWN, kind: 'board', part: board });
          st.shafts.push({ f, tip, who: sdef.who });
          st.impacts.push({ t: ctx.shot.planAt + f / 30, weight: 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'block' });
        } else if (sdef.chest) {
          ctx.posedAt(f - 1, st);
          const f5 = fig('RF5'), depth = f5.spec?.torso?.size?.[2] ?? .3, d = dirOf(WAY, DOWN);
          const tip = f5.chest.localToWorld(v(.04, .36, -depth / 2)).addScaledVector(d, .08);
          ctx.shaft({ th: ctx.shot.planAt + f / 30, tip, way: WAY, down: DOWN, kind: 'body', part: f5.chest });
          st.impacts.push({ t: ctx.shot.planAt + f / 30, weight: 2, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'hit' });
        } else {
          const p = ctx.mark([12.2, 30.7], 222)(sdef.snow[0], sdef.snow[1]);
          const tip = v(p[0], ctx.GY - .12, p[1]);
          ctx.shaft({ th: ctx.shot.planAt + f / 30, tip, way: WAY, down: DOWN, kind: 'snow' });
          st.impacts.push({ t: ctx.shot.planAt + f / 30, weight: 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'block' });
        }
      }
    }
    // the engine's first volley arrows that the scripted shafts replace
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) ||
      (a.to && WHO.some(n => Math.hypot(a.to[0] - AT[n][0], a.to[2] - AT[n][1]) < 2.2))));
    return st;
  },

  cam(ctx, f, t, st) {
    // the plan's keys, straight between them
    const k = Math.min(1, Math.max(0, f / 47));
    let x = ctx.lerp(8.72, 9.04, k), y = ctx.GY + ctx.lerp(1.00, 1.24, k), z = ctx.lerp(34.56, 34.22, k);
    // (v2) pulled back 1.0 m along its bearing by smooth(f24, f40)
    const pull = 1.0 * ctx.smooth(24, 40, f), dl = Math.hypot(x - 12.20, z - 30.70) || 1;
    x += (x - 12.20) / dl * pull; z += (z - 30.70) / dl * pull;
    // (v2) from f26 to f40 the lens 0.3 m higher and the look 0.5 m lower
    const hi = .3 * ctx.smooth(26, 40, f), lo = .5 * ctx.smooth(26, 40, f);
    const raw = { pos: ctx.v(x, y + hi, z), look: ctx.v(11.97, ctx.GY + 1.3 - lo, 30.37), fov: 51.5, roll: 0 };
    const c = ctx.CAM.impactCam(() => raw, st.impacts, {})(t);
    if (f >= 27) return ctx.fewLens(c, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 })(t);
    return c;
  },

  pose(ctx, f, s, st) {
    const A = ctx.A, S = ctx.S, e = u => Math.exp(-7 * u);
    for (let i = 0; i < WHO.length; i++) {
      const n = WHO[i], fig = ctx.cast[n], mk = st.mk(n);
      if (n === 'RF5') {
        // struck on f26: he goes down where he stands from the pose of f25, and is frozen once flat
        if (s >= 14.3667) {
          const q = st.col(Math.min(s, st.col.flat));
          ctx.act('RF5', { x: q.x, z: q.z, yaw: q.yaw, y: q.y }, s, q);
          if (f >= 30) ctx.cast.RF5.props.weapon.visible = false;
          continue;
        }
        // a hand lower to look, never below his shoulder (f18-f24)
        let q = st.standing(n, f, s);
        const look = ctx.smooth(18, 20, f) * (1 - ctx.smooth(24, 26, f));
        if (look > 0) { const bl = A.blendPose(q, { ...q, armL: st.P.RF5.shieldBrace.armL, elbowL: st.P.RF5.shieldBrace.elbowL, wristL: st.P.RF5.shieldBrace.wristL }, .12 * look, fig); q = A.addPose(bl, { headPitch: .18 * look }); }
        ctx.stand(n, mk, q, s);
        continue;
      }
      let q = st.standing(n, f, s);
      // the board jolts under a shaft
      for (const sh of st.shafts) {
        if (sh.who === n && f >= sh.f) { const u = (f - sh.f) / 30; q = A.addPose(q, { lean: -.09 * e(u), headPitch: -.1 * e(u), hips: [0, -.03 * e(u), 0], elbowL: .12 * e(u) }); }
      }
      if (n === 'RF6') {
        const turn = ctx.smooth(27, 31, f) * (1 - ctx.smooth(36, 40, f));
        q = A.addPose(q, { headYaw: .75 * turn, twist: .2 * turn });
        const crouch = ctx.smooth(31, 38, f);
        if (crouch > 0) q = A.blendPose(q, st.crouch6, .85 * crouch, fig);
      }
      if (n === 'RF7') {
        const crouch = ctx.smooth(35, 43, f);
        if (crouch > 0) q = A.blendPose(q, st.crouch7, .90 * crouch, fig);
      }
      if (n === 'RF8') {
        const back = ctx.smooth(30, 37, f);
        mk.x += .52 * back; mk.z += .12 * back;
      }
      if (n === 'RF9') q = A.addPose(q, { headYaw: .52 * ctx.smooth(29, 34, f) });
      ctx.stand(n, mk, q, s);
    }
  },

  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', snap: true, look: [2, 3 + 12, 30] },
    { f: 18, who: 'RF5', emotion: 'fear', blink: false, look: [2, 3 + 12, 30] },
    { f: 26, who: 'RF5', emotion: 'pain', look: null, blink: false },
    { f: 33, who: 'RF5', emotion: 'pain', blink: false, look: null },
    { f: 42, who: 'RF5', emotion: 'pain', blink: false, look: null },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true, look: [2, 3 + 12, 30] },
    { f: 27, who: 'RF6', emotion: 'alarm', blink: false, look: 'RF5' },
    { f: 38, who: 'RF6', emotion: 'fear', blink: false, look: [2, 3 + 12, 30] },
    { f: 44, who: 'RF6', emotion: 'shout', blink: false, look: [2, 3 + 12, 30] },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true, look: [2, 3 + 12, 30] },
    { f: 28, who: 'RF7', emotion: 'alarm', blink: false, look: 'RF5' },
    { f: 32, who: 'RF7', emotion: 'shout', blink: false, look: [-30, 3 + 1.6, 30] },
    { f: 42, who: 'RF7', emotion: 'fury', blink: false, look: [-30, 3 + 1.6, 30] },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true, look: [2, 3 + 12, 30] },
    { f: 27, who: 'RF8', emotion: 'fear', blink: false, look: 'RF5' },
    { f: 40, who: 'RF8', emotion: 'alarm', blink: false, look: [2, 3 + 12, 30] },
    { f: 0, who: 'RF9', emotion: 'fury', snap: true, look: [2, 3 + 12, 30] },
    { f: 29, who: 'RF9', emotion: 'alarm', blink: false, look: 'RF5' },
    { f: 40, who: 'RF9', emotion: 'fear', blink: false, look: 'RF5' },
  ],
};
