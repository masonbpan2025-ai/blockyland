// R04 · plan `volleyLands` · 48 frames · a volley onto boards (model: ARCHERY S4 rain).
// Five raiders face the Qi under their boards; the first volley comes down steep from the west. Boards go up over eight
// frames each (RF7 f0 ... RF5 f8, all up by f16), shafts slam into three of the boards and into the snow in a ripple, and
// RF5's board arm goes down to his side from f18-f24: the arrow takes him in the chest and he folds where he stands
// (flat by f40); the lens tilts down over him from f26 and holds.
import { project, worldOf } from '../c1-project.js';

const ORDER = ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'];          // index i for lineup
const MARKS = { RF9: [10.41, 28.95], RF8: [11.20, 29.94], RF7: [12.20, 30.70], RF6: [13.23, 31.42], RF5: [13.99, 32.45] };
const FUP = { RF9: 2, RF8: 6, RF7: 0, RF6: 4, RF5: 8 };
const BOARD = { side: 'L', normal: [0, .85, .52], up: [0, 1, 0] };
const WAY = [0.9994, 0.035];
const DOWNS = [-.03, .02, .04, -.02, .01, -.04, .03, 0, -.01, .02, -.03, .04, 0];
const OFFSETS = [[-.11, .19], [.13, -.16], [.02, .02]];
// [frame, kind, who | the snow's [along, off] on the band]
const SHAFTS = [
  [10, 'board', 'RF7'], [12, 'snow', [-1.6, -1.0]], [14, 'board', 'RF9'], [17, 'board', 'RF6'],
  [19, 'snow', [0.6, -1.6]], [21, 'board', 'RF8'], [24, 'board', 'RF7'], [26, 'chest', 'RF5'],
  [29, 'snow', [1.9, -0.8]], [31, 'board', 'RF9'], [34, 'board', 'RF6'], [38, 'snow', [-0.4, -2.0]],
  [41, 'snow', [3.0, 0.9]],
];
const HITS = { RF7: [10, 24], RF9: [14, 31], RF6: [17, 34], RF8: [21], RF5: [26] };
const FIVE = ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4'];
const YAW = 270;

/** The chest box's depth (m): its geometry's if the chest is a box, else the figure's own torso spec. */
function chestDepth(T, fig) {
  const chest = fig.chest;
  if (chest.geometry?.parameters?.depth) return chest.geometry.parameters.depth;
  if (fig.spec?.torso?.size?.[2]) return fig.spec.torso.size[2];
  chest.updateWorldMatrix(true, true);
  const inv = new T.Matrix4().copy(chest.matrixWorld).invert(), m = new T.Matrix4(), box = new T.Box3();
  chest.traverse(o => {
    if (!o.isMesh || !o.geometry) return;
    o.geometry.computeBoundingBox();
    const bb = o.geometry.boundingBox.clone();
    bb.applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld));
    box.union(bb);
  });
  return box.max.z - box.min.z;
}

export default {
  id: 'R04',
  figs: ['RF9', 'RF8', 'RF7', 'RF6', 'RF5'],
  focus: { behind: 8, keepBehind: 7.5 },
  arrows: { land: 'first' },
  look: { expose: true },
  hide() { return ['rdInf3:0', 'rdInf3:1', 'rdInf3:2', 'rdInf3:3', 'rdInf3:4']; },
  setup(ctx) {
    const A = ctx.A, GY = ctx.GY, planAt = ctx.shot.planAt, S = ctx.S;

    // ---- the five: each his own idle, the board aimed up at the arrows
    const P = {}, bases = [], aimed = {}, crouched = {};
    const kinds = [['shiftFoot', 'glance'], ['hitch', 'chinUp'], ['adjust', 'lookDown'], ['glance', 'heft'], ['chinUp', 'shiftFoot']];
    const arms = [[.4, .8], [.5, .4], [.6, .7], [.3, .6], [.5, .5]];
    for (const name of ORDER) {
      const fig = ctx.cast[name], p = A.posesFor(fig);
      P[name] = p;
      let base, high;
      if (name === 'RF9') { base = A.blendPose(p.restStand, p.shieldBrace, .5, fig, true); high = A.blendPose(p.ready, p.shieldHigh, .85, fig, true); }
      else if (name === 'RF8') { base = A.blendPose(p.crouchReady, p.shieldBrace, .55, fig, true); high = A.blendPose(p.heroStand, p.shieldHigh, .8, fig, true); }
      else if (name === 'RF7') { base = A.blendPose(p.ready, p.shieldBrace, .6, fig, true); high = A.blendPose(p.crouchReady, p.shieldHigh, .75, fig, true); }
      else if (name === 'RF6') { base = A.blendPose(p.heroStand, p.shieldBrace, .45, fig, true); high = p.shieldHigh; }
      else { base = p.shieldBrace; high = A.blendPose(p.shieldHigh, p.shieldCrush, .5, fig, true); }
      bases.push(base);
      aimed[name] = S.aimBoard(fig, A.addPose(high, { headPitch: .12, twist: .2, headYaw: .15 }), BOARD);
    }
    const crouchPose = (name, headPitch) => S.aimBoard(ctx.cast[name],
      A.addPose({ ...P[name].shieldCrush, armL: P[name].shieldHigh.armL, elbowL: P[name].shieldHigh.elbowL, wristL: P[name].shieldHigh.wristL }, { headPitch }), BOARD);
    crouched.RF6 = crouchPose('RF6', .12);
    crouched.RF7 = crouchPose('RF7', .22);
    const idles = A.lineup(5, 3, { bases, kinds, arms, carry: ORDER.map(() => ({ L: 'board', R: 'rest' })) });

    // ---- one man's pose on a frame: the board going up, his own action over it, the jolt of a shaft
    const st = { aimed, crouched };
    st.poseOf = (name, f, s) => {
      const i = ORDER.indexOf(name), fig = ctx.cast[name];
      let q = A.blendPose(idles[i](s), aimed[name], ctx.smooth(FUP[name], FUP[name] + 8, f), fig, true);
      if (name === 'RF5') {
        const k = ctx.smooth(18, 24, f);
        if (k > 0) {
          // fix 3.1: the board arm goes down to his side (1.0 by f24) so the chest and the shaft in it are seen
          const b = P.RF5.restStand ?? P.RF5.heroStand, arm = {};
          for (const key of ['armL', 'elbowL', 'wristL']) if (b[key] !== undefined) arm[key] = b[key];
          q = A.blendPose(q, { ...q, ...arm }, k, fig, true);
          q = A.addPose(q, { headPitch: .18 * k });
        }
      } else if (name === 'RF6') {
        const k1 = ctx.smooth(30, 34, f), k2 = .8 * ctx.smooth(33, 39, f);
        if (k1 > 0) q = A.addPose(q, { headYaw: .75 * k1, twist: .2 * k1 });
        if (k2 > 0) q = A.blendPose(q, crouched.RF6, k2, fig, true);
      } else if (name === 'RF7') {
        const k = .9 * ctx.smooth(40, 47, f);
        if (k > 0) q = A.blendPose(q, crouched.RF7, k, fig, true);
      }
      const mark = { x: MARKS[name][0], z: MARKS[name][1] };
      if (name === 'RF8') { const k = ctx.smooth(33, 40, f); mark.x += .38 * k; mark.z += .10 * k; }
      for (const fh of HITS[name] ?? []) {
        const u = s - (planAt + fh / 30);
        if (u >= 0 && u < .6) { const e = Math.exp(-7 * u); q = A.addPose(q, { lean: -.09 * e, headPitch: -.1 * e, hips: [0, -.03 * e, 0], elbowL: .12 * e }); }
      }
      return { q, x: mark.x, z: mark.z };
    };

    // ---- RF5: struck at f26, folded where he stood
    const q25 = st.poseOf('RF5', 25, planAt + 25 / 30).q;
    st.fall = A.collapse(ctx.cast.RF5, { at: 14.3667, kind: 'fold', from: q25,
      mark: { x: MARKS.RF5[0], z: MARKS.RF5[1], yaw: ctx.yawOf(YAW), y: GY }, dir: [.62, -.78], ground: GY });

    // ---- the shafts, last: each tip is read on the frame before the hit, with everything above already posed
    const impacts = [], snowy = ctx.mark([12.2, 30.7], 222), counts = {};
    st.shafts = []; st.chestShaft = null;
    for (let j = 0; j < SHAFTS.length; j++) {
      const [fh, kind, what] = SHAFTS[j];
      ctx.posedAt(fh - 1, st);
      const down = Math.PI / 4 + DOWNS[j], c = Math.cos(down), sn = Math.sin(down);
      const dx = WAY[0] * c, dy = -sn, dz = WAY[1] * c, n = Math.hypot(dx, dy, dz);
      const d = ctx.v(dx / n, dy / n, dz / n), th = planAt + fh / 30;
      let tip;
      if (kind === 'board') {
        const man = ctx.cast[what], k = (counts[what] = (counts[what] ?? -1) + 1), [ox, oz] = OFFSETS[k];
        tip = man.props.shield.localToWorld(ctx.v(ox, -0.185, oz)).addScaledVector(d, .035);
        ctx.shaft({ th, tip, way: WAY, down, kind: 'board', part: man.props.shield });
        st.shafts.push({ f: fh, kind, part: man.props.shield, local: man.props.shield.worldToLocal(tip.clone()) });
        impacts.push({ t: th, weight: 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'block' });
      } else if (kind === 'chest') {
        const fig = ctx.cast.RF5, chest = fig.chest, depth = chestDepth(ctx.T, fig);
        ctx.log(`RF5 chest depth ${depth.toFixed(3)} m`);
        tip = chest.localToWorld(ctx.v(.02, .3, -depth / 2)).addScaledVector(d, .10);
        ctx.shaft({ th, tip, way: WAY, down, kind: 'body', part: chest });
        st.chestShaft = { f: fh, part: chest, local: chest.worldToLocal(tip.clone()), tip: tip.clone() };
        st.shafts.push(st.chestShaft);
        impacts.push({ t: th, weight: 2, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'hit' });
      } else {
        const [x, z] = snowy(what[0], what[1]);
        tip = ctx.v(x, GY - .12, z);
        ctx.shaft({ th, tip, way: WAY, down, kind: 'snow' });
        st.shafts.push({ f: fh, kind });
        impacts.push({ t: th, weight: 1, at: [tip.x, tip.y, tip.z], dir: [WAY[0], -1, WAY[1]], res: 'block' });
      }
    }

    // ---- the engine's first volley arrows that a scripted shaft replaces
    const near = (x, z) => ORDER.some(n => Math.hypot(MARKS[n][0] - x, MARKS[n][1] - z) < 0.8);
    ctx.skipArrows(a => a.t0 > 10.3 && a.t0 < 12.4 && (FIVE.includes(a.who) || (a.to && near(a.to[0], a.to[2]))));

    // ---- the lens: the base truck and push on the band, the impacts on it, the fewSharp on the four who stand at f40
    // fix 3.2: the look tilts down over the fallen man from GY+1.3 at f26 to GY+1.02 at f40 (smooth), then holds
    let lookY40 = 1.02;
    const base = t => {
      const f = (t - planAt) * 30, k = ctx.clamp(f / 47);
      const ly = f <= 26 ? 1.3 : f >= 40 ? lookY40 : 1.3 + (lookY40 - 1.3) * ctx.smooth(26, 40, f);
      return { pos: ctx.v(8.72 + .32 * k, GY + 1.00 + .24 * k, 34.56 - .34 * k),
        look: ctx.v(12.20, GY + ly, 30.70), fov: 42, roll: 0 };
    };
    const wrapped = ctx.CAM.impactCam(base, impacts);
    const fewCam = ctx.fewLens(wrapped, ['RF6', 'RF7', 'RF8', 'RF9'], { behind: 8 });
    st.wrapped = wrapped; st.fewCam = fewCam;

    // ---- fix 3.1's check: at f27 the chest's shaft and the board are both in the picture, apart
    ctx.posedAt(27, st);
    if (st.chestShaft) {
      const cs = st.chestShaft, tip = cs.part.localToWorld(cs.local.clone()), board = worldOf(ctx, ctx.cast.RF5.props.shield);
      const cam = base(planAt + 27 / 30), a = project(ctx, cam, tip), b = project(ctx, cam, board);
      const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]);
      const inside = ([x, y]) => Math.abs(x) <= 1 && Math.abs(y) <= 0.894;   // (the picture: x -1..1, the letterbox |y| <= 0.894)
      ctx.log('R04 f27 chest shaft', a.map(v => +v.toFixed(3)), 'board', b.map(v => +v.toFixed(3)),
        'apart x', +dx.toFixed(3), 'y', +dy.toFixed(3), 'inside', inside(a) && inside(b), 'apart', Math.max(dx, dy) >= 0.10);
    } else ctx.log('R04 f27 chest shaft: none recorded');

    // ---- fix 3.2's check: the fallen man's head inside the frame from f30, the four standing faces inside
    const lensCheck = (tag) => {
      let headOK = true, facesOK = true;
      for (const f of [30, 38, 42, 47]) {
        ctx.posedAt(f, st);
        const cam = base(planAt + f / 30), head = project(ctx, cam, worldOf(ctx, ctx.cast.RF5.head))[1], ys = {};
        for (const n of ['RF6', 'RF7', 'RF8', 'RF9']) ys[n] = project(ctx, cam, ctx.headOf(n))[1];
        if (!(head >= -0.85)) headOK = false;
        for (const n of ['RF6', 'RF7', 'RF8', 'RF9']) if (!(ys[n] <= 0.80)) facesOK = false;
        ctx.log(`R04 ${tag} f${f}`, 'RF5 head y', +head.toFixed(3), 'standing',
          ['RF6', 'RF7', 'RF8', 'RF9'].map(n => `${n} ${+ys[n].toFixed(3)}`).join(' '));
      }
      return { headOK, facesOK };
    };
    let lr = lensCheck(0);
    for (let k = 1; k <= 2 && !lr.headOK; k++) {
      lookY40 -= 0.12;
      ctx.log('R04 look f40 lowered to GY+' + lookY40.toFixed(2));
      lr = lensCheck(k);
    }
    ctx.log('R04 lens result', lr, 'lookY40', +lookY40.toFixed(2));
    return st;
  },
  cam(ctx, f, t, st) {
    // (the plan put this at f40; the probe has the fallen man's near head widening the stop from f26 and 9-29 copies of
    // the block behind becoming readable, so the lens is held on the four who stand from the frame he is struck)
    return f < 26 ? st.wrapped(t) : st.fewCam(t);
  },
  pose(ctx, f, s, st) {
    const yaw = ctx.yawOf(YAW);
    for (const name of ORDER) {
      const r = st.poseOf(name, f, s);
      if (name === 'RF5' && f >= 26) ctx.poser('RF5')(st.fall(s));
      else ctx.stand(name, { x: r.x, z: r.z, yaw }, r.q, s);
    }
  },
  faces: [
    { f: 0, who: 'RF5', emotion: 'fear', look: [2, 15, 30], snap: true },
    { f: 18, who: 'RF5', emotion: 'notice' },
    { f: 27, who: 'RF5', emotion: 'surprise', look: null, blink: false },
    { f: 29, who: 'RF5', emotion: 'pain' },
    { f: 42, who: 'RF5', emotion: 'asleep' },
    { f: 0, who: 'RF6', emotion: 'fear', snap: true },
    { f: 29, who: 'RF6', emotion: 'alarm', look: 'RF5' },
    { f: 38, who: 'RF6', emotion: 'fear' },
    { f: 0, who: 'RF7', emotion: 'fury', snap: true },
    { f: 32, who: 'RF7', emotion: 'shout', look: [-30, 4.6, 30] },
    { f: 0, who: 'RF8', emotion: 'alarm', snap: true },
    { f: 30, who: 'RF8', emotion: 'fear' },
    { f: 0, who: 'RF9', emotion: 'fury', look: [2, 15, 30], snap: true },
    { f: 33, who: 'RF9', emotion: 'alarm', look: 'RF5' },
  ],
};
