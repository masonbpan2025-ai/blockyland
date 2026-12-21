// The moves and the cameras of the archery skill test (film/guides/ARCHERY.md), apart from its set, its cast's dress
// and its light, so the same film can be drawn two ways: by archeryFilm.js in a browser, and by
// film/scripts/acting-strip.mjs (film/guides/tests/ARCHERY/study.mjs: box figures, no browser, every frame in seconds).
// Everything an archer does comes from src/cinema/cineArchery.js; the other bodies from cineActing.js.
//
//   createMoves({ wei, archers, sentry, shields, gor }, { GY, pose, root, hands, fault }) ->
//       { direct: { one, two, volley, advance, champion }, shots, cuts, times, marks, seqs, audit, impacts, events, SEQ2 }
//   wei: the captain (right-handed: the bow in the left hand); archers: twelve, hands[i] = 'L' | 'R' (the bow hand);
//   sentry, shields[0..3]: fig.props.shield in handL, a weapon in handR; gor: the champion, fig.props.weapon in handR
//   pose(fig, w, t, q): how the caller poses a figure at w = { x, z, yaw, phase, stride, run } with keys q
//   root: what arrows in the world are added to
// The field runs east (+x): the rank shoots from x = -34 toward +x; the lens stays on the +z side where it can.
import * as T from 'three';
import * as A from '../cineActing.js';
import * as AR from '../cineArchery.js';
import { route } from '../cineGait.js';
import { impactCam } from '../cineCamera.js';
import { archerShot, archerShotTimes } from '../cineArcherShot.js';
import { T as AT, CUT, SHOT2 } from './archeryStory.js';
import { lowestBody } from './bodyGround.js';
// Round 02 (the fix round after the one review, outputs/skill-tests/archery/round-01/critic/REVIEW.md): every arrow's `stick` names the solid it
// goes into (cineArchery seats it there); nobody answers before he is struck; a shot poses only who it shows; the champion's axe stays out of the
// ground and leaves his hand when he falls; he goes to his knees once; "The line looses" is filmed down the rank.

const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
/** The yaw of an archer who stands side-on to a target: the bow hand's side toward it. */
const sideOn = (hand, from, to) => (hand === 'L' ? Math.atan2(to[1] - from.z, -(to[0] - from.x)) : Math.atan2(-(to[1] - from.z), to[0] - from.x));
/** The planks of a held board (minecraftWeapons.createMinecraftShield; acting-strip-lib's shieldBoard), in the shield's own frame: what an arrow goes into. */
const boardOf = fig => { const f = fig.props.shield.userData.face ?? .185; return { min: [-.31, -f, -.47], max: [.31, -f + .06, .47] }; };
const STANCE = { footL: [-.2, .03, 0], footR: [.2, -.03, 0], hips: [0, 0, .04] };       // side-on, the feet a shoulder's width apart on the line of fire
const KNEEL = { footL: [-.19, .12, 0], footR: [.17, -.2, 0], hips: [0, -.03, .44] };    // down on the back knee, the front foot planted

export function createMoves({ wei, archers, sentry, shields, gor }, { GY = 3, pose, root, hands = {}, fault = null }) {
  const add = A.addPose;
  const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, { ...mark, y: GY }, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  /** A figure made an archer; its pose function takes the film time from kit.t (set by the scene before it directs). */
  const kit = (fig, hand) => { const k = { fig, hand, t: 0 }; k.archer = AR.createArcher(fig, { hand, root, fault, cheek: fig.userData.cheek ?? .04, pose: q => { const { x, z, yaw, phase = 0, stride = 0, run, back, ...rest } = q; pose(fig, { x, z, yaw, phase, stride, run, back }, k.t, rest); } }); return k; };
  const KW = kit(wei, 'L'), KA = archers.map((f, i) => kit(f, hands[f.name] ?? (i % 4 === 2 ? 'R' : 'L')));
  /** The body of an archer who stands (or kneels) at a mark, side-on to `toward`: the legs solved once, a breath on top. */
  function standBody(k, mark, toward, { kneel = false, seed = 1 } = {}) {
    const R = A.resolve(k.fig, { x: mark.x, z: mark.z, yaw: sideOn(k.hand, mark, toward), y: GY }, kneel ? (k.hand === 'L' ? KNEEL : A.mirrorPose(KNEEL)) : STANCE);
    return s => ({ ...R.q, x: R.x, z: R.z, yaw: R.yaw, y: GY, lean: (kneel ? .05 : 0) + .012 * Math.sin(s * 1.7 + seed), tilt: .012 * Math.sin(s * 1.3 + seed * 2.1), spine: -.012 * Math.sin(s * 2.3 + seed * 3.3) });
  }
  const shieldPoint = (fig, at) => fig.props.shield.localToWorld(v(at[0], -(fig.props.shield.userData.face ?? .185), at[1]));
  const WEST = PI / 2, EASTWARD = -PI / 2;
  const impacts = [], events = [], audit = [];
  // (two mutants of the answer: nobody answers; everybody answers two frames before the arrow is there)
  const DEAF = fault === 'no-answer', SOON = fault === 'answers-early' ? 2 * F : 0, stagger = (hits, s, o) => AR.stagger(DEAF ? [] : hits, s + SOON, o), felt = beats => (DEAF ? beats.filter(b => !/struck|in the board/.test(b.name)) : beats);
  const idAt = t => CUT[Math.max(0, CUT.findLastIndex(s => t >= s.at - 1e-6))].id;

  // ================================================================== Acts I and II: Wei and a sentry 20 m off
  const W = { x: -16, z: 14 }, S0 = { x: W.x + SHOT2.distance + .2, z: 14 };
  const weiBody = standBody(KW, W, [S0.x, S0.z], { seed: 3 });
  const R1 = AR.releaseAt(97 * F), H1 = 108 * F;                       // the release half a frame before frame 97; in the board on frame 108
  const B1 = { take: 6, grasp: 3, nock: 10, set: 12, hold: 10, follow: 40, recover: 12 };                    // (the bow up and drawn in the engine's 9 frames: the reference's 8)
  const PS = A.posesFor(sentry), DUCK = A.blendPose(PS.shieldBrace, PS.shieldCrush, .55);
  const sentry1 = A.act(sentry, { base: A.idle(21, { base: PS.restStand, kinds: ['shiftFoot', 'glance'], period: 1.4 }), beats: felt([
    { name: 'the shield comes up', at: 93 * F, wind: PS.restStand, hit: PS.shieldBrace, anticipation: 3, top: 0, strike: 7, hold: 13, settle: 2, then: PS.shieldBrace, show: false },
    { name: 'the arrow in the board', at: H1 + 3 * F, wind: PS.shieldBrace, hit: DUCK, anticipation: 1, top: 0, strike: 2, hold: 18, settle: 12, then: A.blendPose(PS.shieldBrace, PS.shieldCrush, .3), show: false }]) });
  const HIT1 = [{ t: H1, dir: [1, 0], w: 1.2, side: -.5 }];
  function sentryAt1(s, t = s) { const st = stagger(HIT1, s, { mass: 1.1, facing: WEST }); play(sentry, { x: S0.x + st.push[0], z: S0.z, yaw: WEST }, add(sentry1(s + SOON), { lean: st.lean, twist: st.twist, spine: st.spine, headPitch: st.headPitch }), t); }
  const seqW = KW.archer.shots([
    { release: R1, time: H1 - R1, target: s => (sentryAt1(s), shieldPoint(sentry, [-.1, .1])), stick: { part: sentry.props.shield, poseAt: sentryAt1, box: boardOf(sentry), sink: .035 }, beats: B1, bodyAt: weiBody, sink: .04, name: 'I: Wei, into the board' },
    // the next arrow: taken and nocked at the end of Act I (it is loosed in Act II, by the archer's shot)
    (() => { const release = 1e3, take = 152 * F, set = (release - take) / F - (B1.hold + AR.SHOT.draw - AR.SHOT.overlap + AR.SHOT.raise + B1.nock + B1.grasp + B1.take); return { release, target: [S0.x, GY + 1.3, S0.z], beats: { ...B1, set }, bodyAt: weiBody, name: 'I: the next arrow (not loosed in this scene)', unseen: true }; })(),
    // Act V: the captain's own arrow (below)
  ].filter(Boolean));
  impacts.push({ t: H1, weight: 2, stop: 0, at: [S0.x - .3, GY + 1.2, S0.z], dir: [1, -.05, 0], by: 'wei', to: 'sentry', res: 'block' });
  function one(t) { KW.t = t; sentryAt1(t); seqW.at(t, weiBody(t)); }

  // ---- Act II: the archer's shot (cineArcherShot.archerShot), played by this archer through its `shooter`
  const TM2 = archerShotTimes({ at: AT.draw, ...SHOT2 }), S_HIT2 = TM2.release + TM2.flight;                // (scene time)
  const sentry2 = A.act(sentry, { base: A.idle(33, { base: PS.heroStand, kinds: ['chinUp', 'glance'], period: 1.5 }), beats: felt([
    { name: 'struck', at: S_HIT2 + 3 * F, wind: PS.heroStand, hit: PS.recoil, anticipation: 1, top: 0, strike: 2, hold: 9, settle: 10, then: A.carryArm(sentry, add(PS.hunch, { lean: .14 }), 'guard'), show: false }]),   // (round 02: hunched over the arrow his sword hung 0.3 m into the ground; he keeps it up before him)
    // (a struck body does not lead with its hips: act's own leads start the root 1.5 frames before a beat, which is 16 cm of sentry before the arrow is there)
    leads: { root: 0, torso: 0, arm: -.6, fore: -1, wrist: -1, head: -1.5 } });
  function sentryAt2(sc, t = sc) { const k = DEAF ? 0 : 1 - (1 - clamp((sc + SOON - S_HIT2) / (9 * F))) ** 2; play(sentry, { x: S0.x + .09 + .38 * k, z: S0.z, yaw: WEST }, sentry2(sc + SOON), t, { skid: sc > S_HIT2 && sc < S_HIT2 + 10 * F }); }
  sentryAt2(S_HIT2 - F); sentry.updateMatrixWorld(true);                                                    // he is read where he stands when he is struck
  const depthOf = fig => fig.spec?.torso?.size?.[2] ?? .3;
  const AIM2 = sentry.chest.localToWorld(v(.04, .3, -depthOf(sentry) / 2 - .03));
  let tFilm2 = AT.draw;
  const SEQ2 = archerShot({ archer: wei, base: { x: W.x, z: W.z }, target: sentry, aim: AIM2, times: TM2, side: 1,
    shooter: KW.archer.shooter({ body: weiBody, stick: { ...AR.bodyBox(sentry, 'chest', { armour: .03 }), poseAt: sc => sentryAt2(sc), sink: .1 }, sink: .14, clear: .3 }) });
  SEQ2.loose.shots.solveAll();                                                                              // (where the arrow stays is taken now: taken on the first frame drawn after the arrival, it posed the sentry at the arrival for that frame)
  impacts.push(SEQ2.impact);
  function two(t) { KW.t = t; tFilm2 = t; const sc = SEQ2.clock(t); sentryAt2(sc, t); SEQ2.directAt(t); seqW.arrowsAt(Math.min(t, 999)); return sc; }

  // ================================================================== Act III: the rank, the order, the shield line
  const RX = -34, TX = 36, N = archers.length;
  const MARK = archers.map((_, i) => (i < 6 ? { x: RX + .12 * ((i * 7) % 3 - 1), z: -5 + 2 * i + .2 * (hash(i, 3) - .5), kneel: true } : { x: RX - 1.75 + .15 * ((i * 5) % 3 - 1), z: -4 + 2 * (i - 6) + .2 * (hash(i, 4) - .5), kneel: false }));
  const rankBody = KA.map((k, i) => standBody(k, MARK[i], [TX, MARK[i].z], { kneel: MARK[i].kneel, seed: 5 + i }));
  const T_UP = AT.rank + 20 * F, T_ORD = AT.order + 14 * F;                                                   // the captain's arm up; the arm down: "Loose!"
  const ORD = AR.rankOrder(N, { order: T_ORD, react: [.2, .5], seed: fault === 'unison' ? 0 : 5, ...(fault === 'unison' ? { react: [.3, .3], apart: 0, holds: [12, 12] } : { since: AT.rank }) });
  // the shield line: four men 76 m off; two arrows each, four more in the ground round them
  const SM = shields.map((_, j) => ({ x: TX + .3 * ((j * 3) % 2), z: -3.3 + 2.2 * j }));
  const PSH = shields.map(f => A.posesFor(f)), hitsOn = shields.map(() => []);
  const T_SEE = T_ORD + .95;                                                                                  // they see it coming
  const shieldMan = shields.map((f, j) => { const P = PSH[j], up = T_SEE + (10 + 3 * ((j * 5) % 4)) * F;
    return A.act(f, { base: A.idle(41 + j * 7, { base: [P.restStand, P.heroStand, P.hunch, P.restStand][j], kinds: ['shiftFoot', 'glance'], period: 1.3 + .15 * j }), beats: [
      { name: 'the board up', at: up, wind: P.ready, hit: P.shieldBrace, anticipation: 3, top: 0, strike: 6, hold: 8, settle: 6, then: A.idle(42 + j * 7, { base: A.blendPose(P.shieldBrace, P.shieldCrush, .5 + .1 * (j % 2)), kinds: ['shiftFoot', 'glance'], period: 1.4 + .15 * j }), show: false }] }); });   // (braced for 1.6 s with no joint turning: the scout's FROZEN, 2026-12-17; idle(seed) over the held board)
  const T_PEEK = AT.peek + 14 * F;
  function shieldAt(j, s, t = s) {
    const st = stagger(hitsOn[j], s, { mass: 1, facing: WEST }), peek = j === 1 ? smooth(T_PEEK, T_PEEK + 8 * F, s) : 0;
    play(shields[j], { x: SM[j].x + st.push[0], z: SM[j].z + st.push[1], yaw: WEST }, add(shieldMan[j](s), { hips: [0, 0, -.14 * peek], lean: st.lean - .16 * peek, twist: st.twist, spine: st.spine - .08 * peek, headPitch: st.headPitch + .28 * peek, tilt: st.tilt }), t);
  }
  const OFFS = [[-.14, .2], [.15, -.12], [.02, .3], [-.18, -.2], [.16, .15], [-.05, -.3], [.1, .28], [-.16, 0]];
  const volleyShot = i => {
    const onShield = i < 8, j = [1, 2, 3, 1, 2, 3, 1, 2][i] ?? 0, off = OFFS[i % OFFS.length];
    return { release: ORD[i].release, speed: 43 + 4 * hash(i, 9), arc: 'low', beats: { ...ORD[i].beats }, bodyAt: rankBody[i], sink: onShield ? .04 : .16, name: `III: ${archers[i].name}`,
      target: onShield ? s => (shieldAt(j, s), shieldPoint(shields[j], off)) : [TX - 1.2 + 3.4 * hash(i, 11), GY, -4.6 + 9.6 * hash(i, 12)],
      stick: onShield ? { part: shields[j].props.shield, poseAt: s => shieldAt(j, s), box: boardOf(shields[j]), sink: .035 } : null,
      onSolved: sh => { if (onShield) hitsOn[j].push({ t: sh.flight.hit, dir: [1, 0], w: .8, side: off[0] * 3 }); impacts.push({ t: sh.flight.hit, weight: 1, stop: 0, at: sh.to.toArray(), dir: [1, -.2, 0], by: archers[i].name, to: onShield ? shields[j].name : 'the ground', res: onShield ? 'block' : 'miss' }); } };
  };
  // the captain: an arm straight up ("Draw!"), and down at the enemy ("Loose!"); the bow carried in the other hand
  const CAP = { x: RX + 1.7, z: 8.6, yaw: EASTWARD }, PWs = A.posesFor(wei);                               // (round 02: a metre further from the rank's end: he stood in front of an archer whose arrow read as sticking out of his hip)
  const ARM_UP = A.pointArm(wei, add(PWs.heroStand, { lean: -.06, headPitch: .1 }), [.28, 1, .08], { side: 'R', via: 'side' });
  const ARM_DOWN = A.pointArm(wei, add(PWs.commandPoint ?? PWs.heroStand, { lean: .12 }), [.08, .06, 1], { side: 'R' });
  const captain = A.act(wei, { base: A.idle(7, { base: PWs.heroStand, kinds: ['chinUp', 'glance'], period: 1.6 }), beats: [
    { name: 'the arm up', at: T_UP, wind: add(PWs.heroStand, { lean: .1, hips: [0, 0, .04] }), hit: ARM_UP, anticipation: 5, top: 0, strike: 5, hold: Math.round((T_ORD - T_UP) / F) - 12, settle: 2, over: .05, give: .2, then: ARM_UP, show: false },
    { name: 'loose!', at: T_ORD, wind: add(ARM_UP, { lean: -.1, spine: -.06 }), hit: ARM_DOWN, anticipation: 4, top: 1, strike: 4, hold: 16, settle: 10, over: .05, give: .2, then: add(PWs.heroStand, { headPitch: .12 }), show: false }] });
  function captainAt(s, t = s) { const r = A.resolve(wei, { ...CAP, y: GY }, captain(s)); KW.t = t; KW.archer.carry({ ...r.q, x: r.x, z: r.z, yaw: r.yaw, y: GY }); }

  // ================================================================== Act IV: three who walk while they aim; one who runs onto their arrows
  const WALK = [9, 10, 11].map((i, n) => ({ i, k: KA[i], z: -8.4 - 1.6 * n, x0: RX + 1 - .7 * n, speed: 1.25 + .06 * n }));
  const T_W0 = AT.walk - 1.2, T_W1 = AT.comes + .2;
  for (const w of WALK) { w.end = w.x0 + w.speed * (T_W1 - T_W0); w.route = route([[T_W0, w.x0, w.z], [T_W1, w.end, w.z]], { leg: w.k.fig }); w.body = s => { const g = w.route(s); return { x: g.x, z: g.z, yaw: g.yaw, phase: g.phase, stride: g.stride, run: g.run, lean: .04 }; }; }
  // the swordsman (the first man of the shield line, the volley's arrows still in his board) runs at them behind his shield
  const SW = shields[0], T_S0 = AT.walk - .6, T_S1 = AT.comes + .4, swordHits = [];                      // (round 02: the route runs 0.4 s past the cut; ending on it, the run slowed to a stand six frames early and the whole pose changed in one frame)
  const swordRoute = route([[T_S0, RX + 31.5, -10], [T_S1, RX + 31.5 - 3.3 * (T_S1 - T_S0), -10]], { leg: SW });
  function swordAt(s, t = s) {
    const g = swordRoute(s), st = stagger(swordHits, s, { mass: 1, facing: WEST }), low = !DEAF && swordHits.length && s > swordHits[0].t ? 1 - Math.exp(-(s - swordHits[0].t) / .15) : 0;
    const rs = A.runStyle(g, { carry: 'shield', weight: 1 });
    // (keepIn: the board stays where the brace holds it. Left to ironFigure's keepHeldClear it was turned up to 70 degrees about the fist whenever a knee came up under it,
    //  and back: a board that flipped twice a stride with the arrows in it, and an arrow fixed on a frame when it was turned lay along it afterwards)
    const P0 = PSH[0].shieldBrace; pose(SW, { ...g, x: g.x + st.push[0] }, t, { ...rs, keepIn: true, armL: P0.armL, elbowL: P0.elbowL, wristL: P0.wristL, lean: (rs.lean ?? 0) + .14 * low + st.lean, spine: (rs.spine ?? 0) + .1 * low + st.spine, headPitch: (rs.headPitch ?? 0) - .25 * low + st.headPitch,
      // (the shoulders do not swing against the hips under a braced board: the rig's own counter-turn of a stride is taken out, as an archer's is, or the board and the arrows in it wag 25 degrees twice a stride)
      twist: (rs.twist ?? 0) + st.twist - Math.sin(g.phase ?? 0) * (g.stride ?? 0) * (.18 + .12 * clamp(g.run ?? 0)) });
  }
  const walkShot = (n, relFrame, hold, onShield, off) => { const w = WALK[n], rel = AR.releaseAt(AT.walk + relFrame * F);
    return { release: rel, speed: 52, beats: { take: false, set: 30, hold }, bodyAt: w.body, sink: onShield ? .04 : .16, name: `IV: ${archers[w.i].name}, walking`,
      target: onShield ? s => (swordAt(s), shieldPoint(SW, off)) : s => { const g = swordRoute(s); return [g.x + .9, GY, -10 + 1.1]; },
      stick: onShield ? { part: SW.props.shield, poseAt: swordAt, box: boardOf(SW), sink: .035 } : null,
      onSolved: sh => { if (onShield) swordHits.push({ t: sh.flight.hit, dir: [1, 0], w: 1, side: off[0] * 3 }); impacts.push({ t: sh.flight.hit, weight: onShield ? 2 : 1, stop: 0, at: sh.to.toArray(), dir: [1, -.05, 0], by: archers[w.i].name, to: onShield ? SW.name : 'the ground', res: onShield ? 'block' : 'miss' }); } }; };

  // ================================================================== Act V: the champion
  const V0 = AT.comes, GZ = .4, G_FROM = [RX + 27.5, GZ], G_TO = [RX + 4, GZ], T_KNEE = V0 + 145 * F, T_FALL = V0 + 216 * F, FALL_FRAMES = 15;
  // every arrow by the frame it arrives (from the act's start), who looses it, and where it goes in
  const PARTS = { chest: f => [f.chest, (x, y) => v(x, y, -depthOf(f) / 2 - .035)], hips: f => [f.hips, (x, y) => v(x, y, -.2)], armL: f => [f.armL, (x, y) => v(-.02 + x, y, -.13)], legR: f => [f.legR, (x, y) => v(x, y, -.13)], legL: f => [f.legL, (x, y) => v(x, y, -.13)] };
  // (round 02: the three whose releases "The line looses" shows are the three its lens sees, nearest first: archers 5, 4 and 3; the ninth arrow
  //  that strikes him, at frame 145, takes him to his knees; the last four come 15 frames later, after he is up again)
  const ARROWS5 = [
    { f: 30, by: 0, part: 'chest', at: [.16, .36], w: 1 },
    { f: 64, by: 5, part: 'chest', at: [-.2, .2], w: 1 }, { f: 69, by: 4, part: 'armL', at: [0, -.16], w: .8 }, { f: 79, by: 3, part: 'hips', at: [.14, .1], w: 1 },
    { f: 95, by: 1, part: 'chest', at: [.02, .12], w: 1 }, { f: 103, by: 8, ground: [1.0, 1.3] }, { f: 112, by: 7, part: 'legR', at: [0, -.22], w: 1.2 }, { f: 120, by: 9, part: 'chest', at: [-.12, .4], w: 1 },
    { f: 128, by: 2, ground: [-.6, -1.2] }, { f: 136, by: 10, part: 'hips', at: [-.16, .14], w: 1 }, { f: 145, by: 6, part: 'chest', at: [.22, .16], w: 1.1 }, { f: 150, by: 11, ground: [.5, -1.0] },
    { f: 204, by: 'wei', part: 'chest', at: [-.02, .3], w: 2.2 }, { f: 208, by: 3, part: 'chest', at: [.1, .44], w: 1.4 }, { f: 212, by: 0, part: 'legL', at: [0, -.18], w: 1.4 }, { f: 214, by: 7, part: 'chest', at: [-.24, .34], w: 1.6 },
  ];
  const gorHits = ARROWS5.filter(a => a.part).map(a => ({ t: V0 + a.f * F, dir: [1, 0], w: a.w, side: (a.at[0] ?? 0) * 3 }));
  const WA = AR.woundedAdvance({ from: G_FROM, to: G_TO, speed: 1.75, start: V0 - 1.5, hits: DEAF ? [] : gorHits.filter(h => h.t < T_FALL - .4), mass: 3, slow: .33, kneelAt: T_KNEE, fallAt: T_FALL, fallFrames: FALL_FRAMES });
  const gorRoute = route(WA.keys, { leg: gor });
  // the axe is carried with its head ahead of him and OFF the ground: level while he is fresh, lower with every wound, up before him on his
  // knees (round 01: A.carryArm 'low' put its head under the grass on 194 of 200 frames)
  const CARRY = { fresh: A.carryArm(gor, {}, { toward: [.3, -1, .25], extend: .86, blade: [.2, .3, .93] }), hurt: A.carryArm(gor, {}, { toward: [.3, -1, .18], extend: .92, blade: [.28, .2, .94] }), knee: A.carryArm(gor, {}, { toward: [.25, -.5, 1], extend: .72, blade: [-.05, .8, .6] }) };
  const mixKeys = (a, b, k) => Object.fromEntries(['armR', 'elbowR', 'wristR'].map(key => [key, Array.isArray(a[key]) ? a[key].map((x, i) => lerp(x, b[key][i] ?? 0, k)) : lerp(a[key], b[key], k)]));
  // the ninth arrow takes him to his knees (cineArchery.fallForward): down in 9 frames, there for 10, up again in 12
  const KN = { down: 9, held: 10, up: 12 };
  const kneeOf = s => clamp((s - T_KNEE) / (KN.down * F)) * (1 - smooth(T_KNEE + (KN.down + KN.held) * F, T_KNEE + (KN.down + KN.held + KN.up) * F, s));
  function gorStand(s, t) {
    const g = gorRoute(s), wa = WA.at(s), st = stagger(gorHits, s, { mass: 3 / (1 + .12 * wa.wounds), facing: WEST });
    const hurt = clamp(wa.wounds / 10), limp = .05 * hurt * Math.sin((g.phase ?? 0)), kn = DEAF ? 0 : kneeOf(s), ff = kn > 0 ? AR.fallForward(kn, 0, gor) : null;
    const up = smooth(T_KNEE + (KN.down + 2) * F, T_KNEE + (KN.down + KN.held) * F, s) * (kn > 0 ? 1 : 0);      // on his knees he lifts his head at them
    const sway = s > T_KNEE ? .03 * Math.sin((s - T_KNEE) * 3.1) : 0;
    pose(gor, { ...g, x: g.x + st.push[0], yaw: WEST }, t, { ...mixKeys(mixKeys(CARRY.fresh, CARRY.hurt, hurt), CARRY.knee, ease(kn)),
      ...(ff ? { legL: ff.legL, legR: ff.legR, kneeL: ff.kneeL, kneeR: ff.kneeR, crouch: ff.crouch } : {}),
      lean: .1 + .14 * hurt + st.lean + (ff ? ff.lean * (.7 - .4 * up) : 0) + sway, spine: .04 + .1 * hurt + st.spine + (ff ? ff.spine * (.7 - .4 * up) : 0), twist: st.twist, tilt: limp + st.tilt + sway * .6, headPitch: -.06 - .22 * hurt + st.headPitch + (ff ? ff.headPitch * (.6 - .6 * up) + .5 * up * kn : 0) });
  }
  // the axe: struck down, it leaves his fist on the first frame of the fall, turns once in the air and lies ahead of his feet (the reference: the
  // struck man's sword flies up out of his hand and is in every frame, FR 10:13.3). Round 01: no wrist was posed in the fall and the axe lay back along his arm, unseen.
  const AXE = root ? gor.props.weapon ?? null : null, AXE_HOME = AXE && { parent: AXE.parent, p: AXE.position.clone(), s: AXE.scale.clone() }, AXE_AIR = 10 * F;
  let axe0 = null;
  function axeHome() { if (AXE && AXE.parent !== AXE_HOME.parent) { AXE_HOME.parent.add(AXE); AXE.position.copy(AXE_HOME.p); AXE.scale.copy(AXE_HOME.s); if (AXE.userData.restQ) AXE.quaternion.copy(AXE.userData.restQ); } }
  function axeDrop(s) {
    if (!AXE) return;
    if (!axe0) {                                                                                             // where it is in his fist on the frame he is struck down, read once
      axeHome(); gorStand(T_FALL, T_FALL); gor.updateMatrixWorld(true);
      axe0 = { p: v(0, 0, 0), q: new T.Quaternion(), s: v(1, 1, 1) }; AXE.matrixWorld.decompose(axe0.p, axe0.q, axe0.s);
      const along = v(.09, 0, .996).normalize();                                                             // it lies across his way, a pace ahead of his toes
      axe0.to = v(gor.position.x - .78, GY + .05 * axe0.s.x + .012, GZ - 1.0); axe0.lie = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(v(0, 1, 0), along, v(0, 1, 0).cross(along)));
    }
    if (AXE.parent !== root) root.add(AXE);
    const u = s - T_FALL, k = clamp(u / AXE_AIR), after = Math.max(0, u - AXE_AIR);
    AXE.scale.copy(axe0.s); AXE.position.lerpVectors(axe0.p, axe0.to, k); AXE.position.y += .5 * 4 * k * (1 - k) + .06 * Math.exp(-after / .07) * Math.abs(Math.sin(after * 24)) * (k >= 1 ? 1 : 0);
    AXE.quaternion.slerpQuaternions(axe0.q, axe0.lie, ease(k)).multiply(new T.Quaternion().setFromAxisAngle(v(1, 0, 0), 2 * PI * k));
  }
  function gorAt(s, t = s) {
    const k = clamp((s - T_FALL) / (FALL_FRAMES * F));
    if (k <= 0) { axeHome(); gorStand(s, t); return; }
    axeDrop(s);
    const g = gorRoute(s), wa = WA.at(s), st = stagger(gorHits, s, { mass: 3 / (1 + .12 * wa.wounds), facing: WEST }), fb = AR.fallBackward(k, gor), { yLift, down, ...keys } = fb;
    // (lying on his back his head is level, not nodding: fallBackward's pitch of .12 hangs the back of a head that is already a box deeper than his trunk 8 cm further down)
    const mark = { x: g.x + st.push[0], z: g.z, yaw: WEST, phase: 0, stride: 0 }, q = { ...keys, ...(keys.lie ? { headPitch: Math.min(keys.headPitch ?? 0, 0) } : {}), y: GY + yLift, freeR: true };
    pose(gor, mark, t, q);
    // (2026-12-16, the scout's SUNK: fallBackward lays him on his back with his head 23 cm into the ground; he is lifted by the lowest of any part of him, his head allowed the rig's own 9 cm: bodyGround.js)
    gor.updateMatrixWorld(true); const under = GY - lowestBody(gor, { headSink: 'rig' }).y;
    if (under > .012) pose(gor, mark, t, { ...q, y: GY + yLift + under - .005 });
  }
  const champShot = (a, n) => {
    const hit = V0 + a.f * F, isWei = a.by === 'wei', k = isWei ? KW : KA[a.by], body = isWei ? capBody : WALK.some(w => w.i === a.by) ? flankBody[a.by] : rankBody[a.by], b0 = body(hit);
    const gx = WA.at(hit).x, dist = Math.hypot(gx - b0.x, GZ - b0.z), time = Math.max(3.5 * F, Math.round(dist / 50 / F * 2) / 2 * F), release = AR.releaseAt(hit - time + F / 2 - 1e-4);
    const [part, at] = a.part ? PARTS[a.part](gor) : [null, null];
    return { by: a.by, spec: { release, time: hit - release, bodyAt: body, sink: a.part ? .13 : .16, name: `V: ${isWei ? 'wei' : archers[a.by].name} (${a.part ?? 'the ground'})`, beats: isWei ? { set: 4, hold: 10 } : { hold: 5 + Math.round(8 * hash(n, 21)) },
      target: a.part ? s => (gorAt(s), part.localToWorld(at(...a.at))) : s => { const g = WA.at(s); return [g.x + a.ground[0] - .6, GY, GZ + a.ground[1]]; },
      stick: a.part ? { ...AR.bodyBox(gor, a.part, { armour: a.part === 'chest' ? .035 : 0 }), poseAt: gorAt, sink: .1 } : null,
      onSolved: sh => impacts.push({ t: sh.flight.hit, weight: a.part ? (a.w > 1.3 ? 3 : 2) : 1, stop: 0, at: sh.to.toArray(), dir: [1, 0, 0], by: isWei ? 'wei' : archers[a.by].name, to: a.part ? gor.name : 'the ground', res: a.part ? 'hit' : 'miss' }) } };
  };
  const capBody = standBody(KW, CAP, [G_TO[0] + 8, GZ], { seed: 9 });
  const flankBody = Object.fromEntries(WALK.map(w => [w.i, standBody(w.k, { x: w.end, z: w.z }, [G_TO[0] + 8, GZ], { seed: 20 + w.i })]));
  const champ = ARROWS5.map(champShot);
  seqW.list.length; // (Wei's Act V arrow is its own sequence: his Act I list ends on an arrow that is never loosed there)
  const seqW5 = KW.archer.shots(champ.filter(c => c.by === 'wei').map(c => c.spec));
  const seqA = KA.map((k, i) => k.archer.shots([volleyShot(i), ...WALK.filter(w => w.i === i).map((w, n) => walkShot(WALK.indexOf(w), [25, 15, 33][WALK.indexOf(w)], [20, 12, 16][WALK.indexOf(w)], WALK.indexOf(w) !== 1, [[-.12, .14], [0, 0], [.14, -.2]][WALK.indexOf(w)])), ...champ.filter(c => c.by === i).map(c => c.spec)]));
  const SEQS = [seqW, seqW5, ...seqA];
  AR.solveShots(SEQS);
  if (AXE) { gorAt(T_FALL + F); events.push({ t: T_FALL + AXE_AIR, kind: 'skid', at: [axe0.to.x, GY, GZ - .2], dir: [-1, 0], strength: .5, n: 6, low: .2, back: .2, size: .35 }); axeHome(); }
  events.push({ t: T_FALL + FALL_FRAMES * F, kind: 'land', at: [WA.at(T_FALL).x + 1.1, GY, GZ], dir: [1, 0], strength: 1.6, n: 26, low: .3, back: .2, size: .8 });
  impacts.push({ t: T_FALL + FALL_FRAMES * F, weight: 3, stop: 0, at: [WA.at(T_FALL).x + 1, GY + .2, GZ], dir: [0, -1, 0], by: gor.name, to: 'the ground', res: 'hit' });

  // ---- the scenes: what is struck is posed first, then the archers (their arrows are laid in what is struck)
  const others = (t, skip) => { for (const q of SEQS) if (!skip.includes(q)) q.arrowsAt(t); };
  // (round 02: a shot poses only the figures it shows. A figure that is not posed is not drawn and casts no shadow: the rank's twelve were drawn,
  //  into the shadow map at least, in every shot of their scenes, the sky included. An arrow whose archer is not in the shot still flies and lands.)
  function volley(t) {
    const id = idAt(t), rank = id === 'rank' || id === 'order', line = id === 'rain' || id === 'peek';
    if (line) for (let j = 0; j < shields.length; j++) shieldAt(j, t);
    if (rank) captainAt(t);
    KA.forEach((k, i) => { k.t = t; if (rank) seqA[i].at(t, rankBody[i](t)); else seqA[i].arrowsAt(t); });
    others(t, seqA);
  }
  function advance(t) {
    const walk = idAt(t) === 'walk';
    if (!walk) swordAt(t);
    for (const w of WALK) { w.k.t = t; if (walk) seqA[w.i].at(t, w.body(t)); else seqA[w.i].arrowsAt(t); }
    others(t, WALK.map(w => seqA[w.i]));
  }
  const LINE = [5, 4, 3], CHAMP_IN = { comes: [], line: LINE, through: WALK.map(w => w.i), knee: [], last: [5, 4], falls: [], after: [] };
  function champion(t) {
    const id = idAt(t), show = CHAMP_IN[id] ?? [], cap = id === 'last';
    if (!cap) gorAt(t);
    KW.t = t; if (cap) seqW5.at(t, capBody(t)); else seqW5.arrowsAt(t);
    KA.forEach((k, i) => { k.t = t; if (show.includes(i)) seqA[i].at(t, (flankBody[i] ?? rankBody[i])(t)); else seqA[i].arrowsAt(t); });
    others(t, [seqW5, ...seqA]);
  }
  const direct = { one: t => { one(t); others(t, [seqW]); }, two: t => { const sc = two(t); others(t, [seqW]); return sc; }, volley, advance, champion };

  // ================================================================== the cameras
  const cam = (pos, look, fov = 38, o = {}) => ({ pos: v(...pos), look: v(...look), fov, roll: 0, ...o });
  const gx = t => gorRoute(t).x, wx = t => WALK[1].route(t).x, sx = t => swordRoute(t).x, u = (t, id) => t - AT[id], KX = WA.at(T_KNEE).x;
  // "The line looses": the lens's focus is on the man who looses next, and goes to the next as his arrow leaves
  const lineRel = LINE.map(i => seqA[i].list.find(sh => /^V:/.test(sh.name ?? ''))?.release ?? AT.line), headOf = i => v(MARK[i].x, GY + (MARK[i].kneel ? 1.12 : 1.6), MARK[i].z);
  const focus = { line: t => { let p = headOf(LINE[0]); for (let n = 1; n < LINE.length; n++) p = p.lerp(headOf(LINE[n]), smooth(lineRel[n - 1] + 3 * F, lineRel[n - 1] + 10 * F, t)); return p; } };
  const cams = {
    // I: over the archer to his mark while he takes the arrow; a profile for the shot; the board; back on him
    take: t => cam([W.x - 2.5 + .22 * u(t, 'take'), GY + 1.62, W.z + 3.7 - .12 * u(t, 'take')], [W.x + 3.6, GY + 1.22, W.z - .7], 38),
    loose1: t => cam([W.x + 1.7 + .22 * u(t, 'loose1'), GY + 1.38, W.z + 3.5 - .22 * u(t, 'loose1')], [W.x + .12, GY + 1.36, W.z], 36),
    hit1: impactCam(t => cam([S0.x - 3.5 + .2 * u(t, 'hit1'), GY + 1.15, S0.z + 2.6], [S0.x - .1, GY + 1.1, S0.z], 36), impacts.filter(i => i.to === 'sentry' && i.t < AT.again)),
    again: t => cam([W.x + 3.3 - .2 * u(t, 'again'), GY + 1.5, W.z + 3.1 - .2 * u(t, 'again')], [W.x + .05, GY + 1.28, W.z], 30),
    // II: the archer's shot's own three lenses
    draw: SEQ2.cams.draw, slow: SEQ2.cams.loose, hit2: impactCam(SEQ2.cams.hit, [SEQ2.impact]),
    // III: low before the rank, a dolly; the captain from his knee; under the arc; the shield line; one board
    rank: t => cam([RX + 6.6, GY + .7, 10.7 - .3 * u(t, 'rank')], [RX - .8, GY + 1.5, 3.6], 42),               // (round 02: turned 6 degrees to the captain, who stands a metre further out)
    order: t => cam([CAP.x + 1.1 - .2 * u(t, 'order'), GY + .7, CAP.z + 4.0], [CAP.x + .3, GY + 1.5, CAP.z - .2], 40, { roll: -.05 }),
    sky: t => cam([1 + 1.5 * u(t, 'sky'), GY + .45, 9.5], [6 + 1.5 * u(t, 'sky'), GY + 4.3, 0], 52),
    rain: impactCam(t => cam([TX - 3.2 + .2 * u(t, 'rain'), GY + .9, 5.3], [TX + .1, GY + 1.0, 1.3], 42), impacts.filter(i => shields.some(s => s.name === i.to) && i.t < AT.walk)),
    peek: t => cam([SM[1].x - 3.0 + .2 * u(t, 'peek'), GY + 2.05, SM[1].z + 1.1], [SM[1].x + .05, GY + 1.3, SM[1].z + .05], 30),
    // IV: at their waists, backing away as they come; then with the man who runs onto the arrows
    walk: t => cam([wx(t) + 4.6 - .45 * u(t, 'walk'), GY + .95, -9.0], [wx(t) + .25, GY + 1.22, -9.7], 44, { roll: .05 }),
    duck: impactCam(t => cam([sx(t) - 4.0 + .5 * u(t, 'duck'), GY + 1.0, -8.1], [sx(t) - .2, GY + 1.12, -10], 38), impacts.filter(i => i.to === SW.name && i.t >= AT.walk)),
    // V: a low hero ahead of him; over the rank's shoulders; beside him; the captain; the fall; the ground afterwards
    comes: impactCam(t => cam([gx(t) - 4.7, GY + .5, GZ + 1.5], [gx(t) + .1, GY + 1.75, GZ], 38), impacts.filter(i => i.to === gor.name)),
    // (round 02) from the rank's flank at a kneeling archer's shoulder, down the rank: the three nearest in profile, one behind another, their bows
    // whole, the champion beyond them. (Round 01's lens stood behind the rank: three blurred backs of heads and no bow.)
    line: t => cam([RX - 7.0 + .22 * u(t, 'line'), GY + 1.22, 8.3 - .1 * u(t, 'line')], [RX + .5, GY + 1.2, 3.9], 25.5),
    knee: impactCam(t => cam([KX - 4.7 + .14 * u(t, 'knee'), GY + .45, GZ + 2.4], [KX + .1, GY + 1.4 - .5 * smooth(T_KNEE, T_KNEE + .35, t), GZ], 38), impacts.filter(i => i.to === gor.name)),       // (he is whole in the picture: at 3.7 m his legs were under the frame and the knees were not seen to give)
    // (round 02: the lens goes on at the pace he had when the shot began, so every arrow that slows him sets him back in the frame; locked to him, his slowing was not in the picture)
    through: impactCam(t => { const x = gx(AT.through) - WA.at(AT.through).speed * u(t, 'through'); return cam([x - 1.8, GY + 1.0, GZ + 5.3], [x - .4, GY + 1.45, GZ], 36); }, impacts.filter(i => i.to === gor.name)),
    last: t => cam([CAP.x + 3.8 - .25 * u(t, 'last'), GY + 1.55, CAP.z + 1.05], [CAP.x + .1, GY + 1.58, CAP.z], 30),
    falls: impactCam(t => cam([gx(T_FALL) - 3.2 + .28 * u(t, 'falls'), GY + .6 + .12 * u(t, 'falls'), GZ + 2.5 - .15 * u(t, 'falls')], [gx(T_FALL) + .6, GY + 1.3 - .55 * smooth(T_FALL, T_FALL + .5, t), GZ], 40), impacts.filter(i => i.to === gor.name || i.by === gor.name)),
    after: t => { const k = ease(u(t, 'after') / 1.2); return cam([gx(T_FALL) - 2.4 - .9 * k, GY + 1.0 + 2.5 * k, GZ + 3.2 + .5 * k], [gx(T_FALL) + 1.0, GY + .35, GZ], 36); },
  };
  const SUBJECT = { take: [wei, sentry], loose1: [wei], hit1: [sentry], again: [wei], draw: [wei], slow: [wei], hit2: [sentry], rank: [archers[2], archers[3], wei], order: [wei], sky: [archers[0]], rain: shields, peek: [shields[1]],
    walk: [archers[10], archers[9], archers[11]], duck: [SW], comes: [gor], line: LINE.map(i => archers[i]), through: [gor], knee: [gor], last: [wei], falls: [gor], after: [gor] };
  const CLOSE = new Set(['again', 'draw', 'order', 'peek', 'last', 'hit2', 'duck']);                                   // (round 02: the struck sentry's and the runner's boards and faces were turned from the key, nearly black)
  const shots = CUT.map(s => ({ at: s.at, scene: s.scene, name: s.name, id: s.id, cam: cams[s.id], look: 'goldenHour', subject: SUBJECT[s.id], ...(CLOSE.has(s.id) ? { side: 'face' } : {}), ...(s.id === 'draw' ? { smear: SEQ2.shots[0].smear } : s.id === 'slow' ? { smear: SEQ2.shots[1].smear } : {}) }));

  // ---- what the checks read: every shot a viewer sees, with its archer, its arrow and what it strikes
  const figOf = name => [sentry, ...shields, gor].find(f => f.name === name) ?? null;
  const endOf = t => { const i = CUT.findLastIndex(s => t >= s.at - 1e-6); return (CUT[i + 1]?.at ?? CUT.end) - F; };
  const sceneEnd = t => { const i = CUT.findLastIndex(s => t >= s.at - 1e-6), sc = CUT[i].scene; let j = i; while (CUT[j + 1]?.scene === sc) j++; return (CUT[j + 1]?.at ?? CUT.end) - F; };
  const sceneStart = t => { const i = CUT.findLastIndex(s => t >= s.at - 1e-6), sc = CUT[i].scene; let j = i; while (CUT[j - 1]?.scene === sc) j--; return CUT[j].at; };
  const declare = (who, k, sh) => { const imp = impacts.find(i => Math.abs(i.t - sh.flight.hit) < 1e-6 && i.by === who); audit.push({ who: `${sh.name ?? who}`, archer: k.archer, shot: sh, target: imp && figOf(imp.to) ? { fig: figOf(imp.to), name: imp.to } : null, from: sceneStart(sh.flight.hit), until: sceneEnd(sh.flight.hit) }); };
  declare('wei', KW, seqW.list[0]); for (const sh of seqW5.list) declare('wei', KW, sh);
  seqA.forEach((q, i) => q.list.forEach(sh => declare(archers[i].name, KA[i], sh)));
  // Act II's arrow flies on the scene's clock (slow motion): the audit is told how film time maps onto it
  const shot2 = SEQ2.loose.shots.list[0]; shot2.name = 'II: Wei, the archer\'s shot';
  const filmOf = sc => { if (sc <= TM2.release + 4 * F) return sc; let lo = TM2.cut, hi = TM2.end; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (SEQ2.clock(m) < sc) lo = m; else hi = m; } return hi; };
  audit.push({ who: shot2.name, archer: KW.archer, shot: shot2, clock: SEQ2.clock, film: filmOf, target: { fig: sentry, name: sentry.name }, from: AT.draw, until: AT.rank - F });

  return { direct, shots, cams, focus, cuts: CUT.map(s => s.at), impacts, events, audit, SEQ2, SEQS, seqW, seqW5, seqA, shown: { LINE, CHAMP_IN }, kits: { wei: KW, archers: KA }, ranks: [archers.map((a, i) => `III: ${a.name}`)],
    times: { R1, H1, TM2, S_HIT2, T_UP, T_ORD, T_SEE, T_PEEK, V0, T_KNEE, KN, T_FALL, FALL_FRAMES, AXE_AIR, release: Object.fromEntries(SEQS.flatMap(q => q.list).filter(sh => !sh.unseen).map(sh => [sh.name, [+sh.release.toFixed(3), +sh.flight.hit.toFixed(3)]])) },
    marks: { W, S0, CAP, MARK, SM, RX, TX, WALK, G_FROM, G_TO, GZ, gorAt: t => WA.at(t), fallAt: [WA.at(T_FALL).x, GZ] }, hideArrows: () => { for (const q of SEQS) q.hideArrows(); SEQ2.arrow.visible = false; if (SEQ2.streak) SEQ2.streak.visible = false; axeHome(); } };
}
