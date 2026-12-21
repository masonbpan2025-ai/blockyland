// Act VII of the body-acting skill test (film/guides/BODY_ACTING.md, "Added in round 07"): the basics that the sword-fight
// rework of 2026-11-27 put into src/cinema/cineActing.js, each on its own, in the yard:
//   1  a POINT beside a CUT on one cane: the thrust's point on it and held; the cut's MIDDLE on it, the point past it,
//      then on through (the cane is cut: its top falls and stays where it fell)                swing(), a beat's `through`
//   2  four cuts in four planes with no guard between, each taking the cane a length shorter   chain(), SWING_LEAD
//   3  getting out of the way of a swung mace: a lean, a duck, a step, each starting on the
//      first frame of the strike; then a turn off the line                                     dodge()
//   4  a kick, the standing foot on the ground on every frame; the man kicked waits for the
//      sole and answers on the contact frame                                                   kick(), a beat's `answer`
//   5  BEFORE: a body thrown by a blade, as Act III throws one (a blade does not throw a body)
//   6  down where he stands, in two kinds: folded over, and over backwards; what he held falls collapse(), dropPath()
// Like bodyActingMoves.js this knows nothing of how a figure is dressed or drawn: the film (bodyActingFilm.js) and the
// browser-free study (film/guides/tests/BODY_ACTING/study.mjs) both play it.
//
//   createBasics({ hero, heavy, men: [thrown, folded, knelt] }, { GY, pose, at, frames (each shot's length: bodyActingStory.js BASICS_FRAMES) }) ->
//     { direct(t), shots, cams, times, actions, events, set, props, setProps(t), cast, report() }
//   set: a Group for the scene (what has left a hand lies in it); props: [{ kind: 'stump' | 'cane', group, size }] the
//   caller gives each group a mesh of that size; they are shown only while this act plays.
import * as T from 'three';
import * as A from '../cineActing.js';
import { frameFor, pushIn, slowMo } from '../cineCamera.js';
import { BASICS_FRAMES } from './bodyActingStory.js';
import { lowestBody } from './bodyGround.js';

const PI = Math.PI, F = 1 / 30, EAST = -PI / 2, WEST = PI / 2;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const EASES = { out: k => 1 - (1 - k) ** 2, smooth: ease, even: k => k };
const fwdOf = yaw => [-Math.sin(yaw), -Math.cos(yaw)], rightOf = yaw => [Math.cos(yaw), -Math.sin(yaw)]; // in x and z
/** A place `right` and `forward` metres from a mark, in the world: [x, z]. */
const off = (mark, right, forward) => { const f = fwdOf(mark.yaw), r = rightOf(mark.yaw); return [mark.x + f[0] * forward + r[0] * right, mark.z + f[1] * forward + r[1] * right]; };
const facing = (dx, dz) => Math.atan2(-dx, -dz);

export function createBasics({ hero: SW, heavy: BK, men }, { GY = 3, pose, at: T0, frames: LEN = BASICS_FRAMES }) {
  const [M0, M1, M2] = men, HS = SW.height * (SW.baseScale ?? 1), HB = BK.height * (BK.baseScale ?? 1), O = { x: 0, z: 0, yaw: 0, y: 0 };
  const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  /** ... and lifted by whatever of it is under the ground on this frame (a man driven back on his toes, a man going down: BODY_ACTING.md, Known limits round 08). */
  // (2026-12-16, the scout's SUNK: A.lowestOf reads the legs and boots only, so a man laid on his face had his boots on the ground and his
  //  head 40-50 cm under it. A man down (lying, or tipped past 60 degrees on his way) is grounded by the lowest of ANY part of him, his head
  //  allowed what the rig's own lie puts under the trunk's line, 9 cm: bodyGround.js.)
  const down = p => !!p.lie || Math.abs(p.fly ?? 0) > 1.1;
  const grounded = (fig, mark, p, t, extra) => { const r = play(fig, mark, p, t, extra); fig.updateMatrixWorld(true); const under = GY - (down(p) ? Math.min(A.lowestOf(fig), lowestBody(fig, { headSink: .09 }).y) : A.lowestOf(fig)); if (under > .012) play(fig, mark, p, t, { ...extra, ...(down(p) ? { y: (r.q.y ?? GY) + under - .008 } : { crouch: (r.q.crouch ?? 0) - (under - .008) }) }); return r; }; // (by `crouch`, so the body rises over a root that stays on the ground; a body lying, by its whole height: crouch drops the hips along its length)
  /** Stand a figure in a pose now (to read where its parts are, or to find a lens). */
  const standAt = (fig, mark, p) => { const r = A.resolve(fig, mark, p); fig.poseFn(fig, { ...r, ...r.q, y: r.q?.y ?? mark.y ?? GY }); fig.updateMatrixWorld(true); return r; };
  /** Key poses at frames ([{ f, pose, ease }], as dodge() and kick() give them) read at frame f. */
  const keyed = (fig, keys, f) => { if (f <= keys[0].f) return keys[0].pose; if (f >= keys.at(-1).f) return keys.at(-1).pose; let i = 1; while (keys[i].f <= f) i++; const a = keys[i - 1], b = keys[i]; return A.blendPose(a.pose, b.pose, (EASES[b.ease] ?? ease)((f - a.f) / (b.f - a.f)), fig); };
  /** A dodge's mark keys ([{ f, back, side, turn }]) read at frame f. */
  const marked = (keys, f) => { if (f <= keys[0].f) return keys[0]; if (f >= keys.at(-1).f) return keys.at(-1); let i = 1; while (keys[i].f <= f) i++; const a = keys[i - 1], b = keys[i], k = (EASES[b.ease] ?? EASES.out)((f - a.f) / (b.f - a.f)); return { back: lerp(a.back, b.back, k), side: lerp(a.side, b.side, k), turn: lerp(a.turn, b.turn, k) }; };
  const alive = (p, t, k = 1) => A.addPose(p, { spine: -.02 * k * Math.sin(t * 3.1), headYaw: .05 * k * Math.sin(t * 1.9), headPitch: .02 * k * Math.sin(t * 1.3), hips: [.006 * k * Math.cos(t * 2.1), 0, 0] });
  const front = p => ({ ...p, headYaw: (p.headYaw ?? 0) * .3 });
  const tipOf = fig => fig.props.tip.getWorldPosition(v(0, 0, 0)), fistOf = fig => fig.props.weapon.getWorldPosition(v(0, 0, 0));
  /** Where a share `k` of what a figure holds is, in the world, as it stands now. */
  const along = (fig, k) => fistOf(fig).lerp(tipOf(fig), k);
  const events = [];

  // ---------------------------------------------------------------- the times (30 fps; every shot starts on a frame)
  const CUT = {}; { let n = 0; for (const [k, len] of Object.entries(LEN)) { CUT[k] = T0 + n * F; n += len; } CUT.end = T0 + n * F; }

  // ---------------------------------------------------------------- 1: a point beside a cut (the hero at 8, -40, facing east; the lens on his sword side)
  const PS = A.posesFor(SW), GUARD = A.carryArm(SW, front(PS.ready), 'guard');
  const P1 = { x: 8.05, z: -40, yaw: EAST }, CANE_W = .09, POINT_H = .56, CUT_H = .6;
  const COCK = A.cockArm(SW, front(PS.thrustWind), [.02, .04, 1], { from: [.45, -.95, -.3], extend: .66 });
  const JAB_BODY = A.addPose(front(PS.lunge), { hips: [0, -.14, -.1], lean: -.1 });
  const tipIn = p => { standAt(SW, O, p); const q = tipOf(SW); return [q.x, q.y, -q.z]; }; // right, up, forward of the mark (m)
  // the cane stands where the thrust's point stops; the cut is then stepped until its MIDDLE is on the same cane
  let JAB = A.thrustArm(SW, JAB_BODY, [.12, POINT_H, 9]), cutA = A.swing(SW, { plane: 'diagonalR', tall: CUT_H }), stepA = .4, caneAt = [cutA.meet[0], tipIn(JAB)[2] + CANE_W / 2];
  for (let n = 0; n < 4; n++) {
    JAB = A.thrustArm(SW, JAB_BODY, [caneAt[0] / HS, POINT_H, caneAt[1] / HS]); // (aimed AT the cane: the arm straight, the blade in its line, the point on it)
    caneAt = [cutA.meet[0], tipIn(JAB)[2] + CANE_W / 2 - .01];
    stepA += (caneAt[1] - cutA.meet[2]) / HS; cutA = A.swing(SW, { plane: 'diagonalR', tall: CUT_H, step: stepA });
  }
  const [CX, CZ] = off(P1, caneAt[0], caneAt[1]);
  // the scene's clock: the cut's last frame before the cane, the contact and the two frames after are shown at a fifth
  // (15 film frames: cineShots.slowMo), so the contact can be paused on while nothing is held
  const S_POINT = T0 + 20 * F, S_CUT = T0 + 48 * F, slow = slowMo({ from: S_CUT - F, to: S_CUT - F + 15 * F, rate: 1 / 5, rate1: 1 / 5, out: 3 });
  const T_CUT = slow.film(S_CUT);                                          // the film time of the cut's contact
  const clock = t => (t < CUT.chain ? slow(t) : t);                        // what the cane and its pieces are read with
  const guardLive = t => A.addPose(alive(GUARD, t), { elbowL: .4 * (1 - smooth(T0, T0 + .45, t)), armL: [.12 * (1 - smooth(T0, T0 + .45, t)), 0] }); // (his free arm settles as the act opens)
  const pointer = A.act(SW, { base: guardLive, beats: [{ name: 'the point', at: S_POINT, wind: COCK, hit: JAB, anticipation: 7, top: 2, strike: 3, hold: 10, settle: 7, over: .02, sink: 0, thrust: true, lead: true }] });
  const cutter = A.act(SW, { base: guardLive, leads: A.SWING_LEAD, beats: [cutA.beat(S_CUT, { name: 'the cut', hold: 6, settle: 9 })] });
  const S_MID = S_POINT + 19 * F;
  function point(t) { const s = slow(t); play(SW, P1, s < S_MID ? pointer(s) : cutter(s), t); }

  // ---------------------------------------------------------------- 2: four cuts in four planes, no guard between
  // (a second cane, further along the yard: the first stays behind him as it was left, cut, its top on the ground)
  const CHAIN = [['level', .76], ['backhand', .65], ['rising', .54], ['diagonalL', .44]]; // (the last no lower: on its way through, a cut at the knee has its point in the ground)
  const cuts = CHAIN.map(([plane, tall]) => A.swing(SW, { plane, tall }));
  const CX2 = CX + 2.6, CZ2 = CZ;
  const P2 = { x: CX2 - cuts[0].meet[2], z: CZ2 - cuts[0].meet[0], yaw: EAST }, caneBearing = Math.atan2(CZ2 - P2.z, CX2 - P2.x);
  // each cut is turned onto the cane (a few degrees about his mark: the planes meet 4-17 cm apart across his line)
  const yaws = cuts.map(c => EAST - (caneBearing - Math.atan2(c.meet[0], c.meet[2])));
  const T_CHAIN = CUT.chain + 14 * F, EVERY = 7;
  const chained = A.act(SW, { base: guardLive, leads: A.SWING_LEAD, beats: A.chain(cuts.map((c, i) => c.beat(0, { name: `cut ${i + 1}: ${CHAIN[i][0]}` })), { at: T_CHAIN, every: EVERY }) });
  const T_CUTS = cuts.map((c, i) => T_CHAIN + i * EVERY * F);
  const yaw2 = t => { let y = yaws[0]; for (let i = 1; i < yaws.length; i++) y = lerp(y, yaws[i], smooth(T_CUTS[i] - 6 * F, T_CUTS[i] - 2 * F, t)); return lerp(y, EAST, smooth(T_CUTS.at(-1) + 6 * F, T_CUTS.at(-1) + 12 * F, t)); };
  function chain(t) { play(SW, { ...P2, yaw: yaw2(t) }, chained(t), t); }

  // ---------------------------------------------------------------- the cane: a stump, and lengths that fall where they are cut
  const TOP = 1.0 * HS, TOP2 = .9 * HS, FOOT = .26;
  /** A cane in a stump: lengths from the top down, each falling (A.dropPath) on the frame it is cut. cutsAt: [[height (m), time, [dx, dz] the way it falls, how far (m), frames]]. */
  const caneOf = (x, z, top, cutsAt) => { const hs = cutsAt.map(c => c[0]), tops = [top, ...hs], bottoms = [...hs, FOOT];
    const stump = { kind: 'stump', group: new T.Group(), size: [.36, FOOT, .36] }; stump.group.position.set(x, GY + FOOT / 2, z);
    return [stump, ...tops.map((tp, i) => { const len = tp - bottoms[i], mid = v(x, GY + bottoms[i] + len / 2, z), c = cutsAt[i];
      return { kind: 'cane', group: new T.Group(), size: [CANE_W, len, CANE_W], mid, cutAt: c?.[1] ?? Infinity, fall: c ? A.dropPath({ from: { pos: mid, quat: new T.Quaternion() }, at: c[1], ground: GY + CANE_W / 2 - .04, dir: c[2], frames: c[4] ?? 9, far: c[3] }) : null }; })]; };
  // (which way each length falls: the way the blade went, and none onto another)
  const props = [
    ...caneOf(CX, CZ, TOP, [[CUT_H * HS, S_CUT, [.8, -.6], .62, 11]]),      // (the scene's time: read with the slowed clock)
    ...caneOf(CX2, CZ2, TOP2, [[CHAIN[0][1] * HS, T_CUTS[0], [-.2, -1], .75], [CHAIN[1][1] * HS, T_CUTS[1], [.5, 1], .55], [CHAIN[2][1] * HS, T_CUTS[2], [.9, -1], 1.05], [CHAIN[3][1] * HS, T_CUTS[3], [-.5, 1], .8]]),
  ], set = new T.Group();
  for (const L of props) if (L.fall) events.push({ t: (L.cutAt === S_CUT ? T_CUT + 4 * F : L.cutAt) + 9 * F, kind: 'skid', at: [L.fall(1e9).pos.x, GY, L.fall(1e9).pos.z], dir: [0, 1], strength: .25, n: 2, low: .2, size: .3 });
  function setProps(t) {
    const s = clock(t);
    for (const L of props) { if (L.kind !== 'cane') continue; const d = L.fall?.(s); if (d) { L.group.position.copy(d.pos); L.group.quaternion.copy(d.quat); } else { L.group.position.copy(L.mid); L.group.quaternion.identity(); } }
  }

  // ---------------------------------------------------------------- 3: getting out of the way (the hero at 5.3, -40 facing west; the heavy east-bound)
  const PB = A.posesFor(BK), B_GUARD = A.carryArm(BK, A.addPose(PB.ready, { lean: .08, hips: [0, 0, .04] }), 'low'); // (the mace low on a long arm between blows: carried folded like his wind-ups, the arm went from one to the next as a bracket)
  const Q = { x: 5.3, z: -40, yaw: WEST }, HEAD_AT = .86, DIR = -1, LAG_B = 8; // (LAG_B: his mace 8 degrees behind his arm on the way in, not the 25 of a sword: its haft lay in his own gauntlet)
        // (a mace lands by its head, not by the middle of its haft; he turns toward the lens)
  const headAt = mark => { standAt(SW, { ...mark, y: GY }, GUARD); return SW.head.localToWorld(v(0, .25, 0)); };
  const chestAt = mark => { standAt(SW, { ...mark, y: GY }, GUARD); return SW.chest.getWorldPosition(v(0, 0, 0)).setY(GY + .74 * HS); };
  /** The mark from which a swing's meeting place is `aim` with the swinger heading `yaw`; or, from a mark he already stands on, the heading that puts it there. */
  const aimed = (sw, aim, yaw, mark0 = null) => {
    if (!mark0) { const f = fwdOf(yaw), r = rightOf(yaw); return { x: aim.x - f[0] * sw.meet[2] - r[0] * sw.meet[0], z: aim.z - f[1] * sw.meet[2] - r[1] * sw.meet[0], yaw }; }
    return { ...mark0, yaw: facing(aim.x - mark0.x, aim.z - mark0.z) + Math.atan2(sw.meet[0], sw.meet[2]) };
  };
  /** A mark moved as a dodge moves it: `back` away from the way it faces, `side` to its right (m), turned by `turn`. */
  const moved = (mark, back, side, turn = 0) => { const [x, z] = off(mark, side, -back); return { x, z, yaw: mark.yaw + turn }; };
  // every dodge starts on the first frame of the strike it avoids (f = -3) and not before (the step is told the strike
  // is one frame long, so it too starts at -3 and is a pace back by the contact frame)
  const lean = A.dodge(SW, { kind: 'lean', base: GUARD, then: GUARD }), turn = A.dodge(SW, { kind: 'turn', base: GUARD, then: GUARD, dir: DIR }), step = A.dodge(SW, { kind: 'step', base: GUARD, then: GUARD, strike: 1 });
  const T_BLOWS = [16, 37, 60].map(n => CUT.dodge + n * F), F_ROUND = turn.mark.at(-1).f, STEP_BACK = step.mark.at(-1).back;
  // where he is after the turn: off the line as the library's turn has it, and round to face the heavy again
  const blowA = A.swing(BK, { plane: 'level', tall: (headAt(Q).y - GY) / HB, at: HEAD_AT, lag: LAG_B }), BQ = aimed(blowA, headAt(Q), EAST);
  const E0 = moved(Q, turn.mark.at(-1).back, turn.mark.at(-1).side), YAW_E = facing(BQ.x - E0.x, BQ.z - E0.z), E = { ...E0, yaw: YAW_E };
  const blowB = A.swing(BK, { plane: 'overhead', tall: (SW.head.localToWorld(v(0, .45, 0)).y - GY) / HB, at: HEAD_AT, through: 55, lag: LAG_B }); // (through 55: carried the library's 100 degrees on, a mace that has missed is in the ground)
  // the third blow follows him: turned onto where he now stands, and stepped the half pace further that he is away
  const aim3 = chestAt(E), far3 = Math.hypot(aim3.x - BQ.x, aim3.z - BQ.z); let step3 = .4, blowC = A.swing(BK, { plane: 'diagonalR', tall: (aim3.y - GY) / HB, at: HEAD_AT, lag: LAG_B });
  for (let n = 0; n < 3; n++) { step3 += (far3 - Math.hypot(blowC.meet[0], blowC.meet[2])) / HB; blowC = A.swing(BK, { plane: 'diagonalR', tall: (aim3.y - GY) / HB, at: HEAD_AT, step: step3, lag: LAG_B }); }
  const SWINGS = [['level', 'lean'], ['overhead', 'turn'], ['diagonalR', 'step'], ['backhand', 'duck']], blows = [blowA, blowB, blowC];
  const bMarks = [BQ, aimed(blowB, headAt(Q), 0, BQ), aimed(blowC, aim3, 0, BQ)];
  const bGuardLive = t => alive(B_GUARD, t, 1.4);
  // (hold 5: a swing's far side is reached 3-4 frames after the contact; let go of sooner, the mace turns back half way round)
  const heavy3 = A.act(BK, { base: bGuardLive, leads: A.SWING_LEAD, beats: blows.map((sw, i) => sw.beat(T_BLOWS[i], { name: `the mace: ${SWINGS[i][0]}`, anticipation: 6, hold: i === 2 ? 14 : 5, settle: 5 })) }); // (the last is held on its far side until the cut: brought back to his low carry from that deep step, the head of the mace went through the ground)
  const bYaw3 = t => { let y = bMarks[0].yaw; for (let i = 1; i < bMarks.length; i++) y = lerp(y, bMarks[i].yaw, smooth(T_BLOWS[i] - 9 * F, T_BLOWS[i] - 4 * F, t)); return y; };
  const DODGES = [lean, turn, step];
  const hero3 = t => { for (let i = 0; i < DODGES.length; i++) { const f = (t - T_BLOWS[i]) / F, k = DODGES[i].keys; if (f > k[0].f && f < k.at(-1).f) return alive(keyed(SW, k, f), t, .5); } return guardLive(t); };
  const mark3 = t => {
    const f1 = (t - T_BLOWS[1]) / F, f2 = (t - T_BLOWS[2]) / F;
    if (f1 <= turn.keys[0].f) return moved(Q, marked(lean.mark, (t - T_BLOWS[0]) / F).back * (1 - smooth(T_BLOWS[0] + 1 * F, T_BLOWS[0] + 5 * F, t)), 0); // the lean gives 6% of his height and comes back
    const m = marked(turn.mark, f1), a = moved(Q, m.back, m.side), yaw = WEST + m.turn + (YAW_E - WEST) * smooth(0, F_ROUND, f1);
    if (f2 <= step.keys[0].f) return { x: a.x, z: a.z, yaw };
    return moved({ ...E, yaw }, marked(step.mark, f2).back, 0);            // a pace back, and he stays there
  };
  const Q4 = moved(E, STEP_BACK, 0);                                        // where the next shot finds him (his heading there is YAW_E)
  function dodge(t) {
    play(BK, { ...BQ, yaw: bYaw3(t) }, heavy3(t), t);
    const f1 = (t - T_BLOWS[1]) / F, f2 = (t - T_BLOWS[2]) / F; play(SW, mark3(t), hero3(t), t, { skid: (f1 > -3 && f1 < F_ROUND) || (f2 > -3 && f2 < 0) });
  }
  events.push({ t: T_BLOWS[2] - 1 * F, kind: 'skid', at: [E.x + (Q4.x - E.x) * .6, GY, E.z + (Q4.z - E.z) * .6], dir: [1, 0], strength: .45, n: 4, low: .3, size: .4, away: [0, 1] });

  // ---------------------------------------------------------------- 4: a duck, a step in and a kick, and the answer to it
  // the heavy has come on after him (the cut hides it) and swings back across at his head; the hero goes under it, comes
  // up stepping in on his rear foot, and puts the other sole in the heavy's belly as the mace goes up again
  const blowD = A.swing(BK, { plane: 'backhand', tall: (headAt(Q4).y - GY) / HB, at: HEAD_AT, lag: LAG_B }), B4 = aimed(blowD, headAt(Q4), YAW_E + PI);
  const T_BACK = CUT.kick + 14 * F, T_KICK = T_BACK + 10 * F;
  const duck0 = A.dodge(SW, { kind: 'duck', base: GUARD, then: false });
  // (his sword goes back over his sword shoulder, the point up: drawn back level as the library has it, the point passes through the ground on the way down and up again)
  const duck = { ...duck0, keys: duck0.keys.map(k => (k.name === 'start' ? k : { ...k, pose: { ...k.pose, ...A.reach(SW, k.pose, { toward: [.75, .1, -.3], extend: .5, blade: [.4, .6, -.69] }) } })) }; // (folded tight: it opens as it comes back to the guard)
  // the heavy, risen for his next blow on the feet his last one left him: the mace up behind his head, his belly open
  const RISE0 = { ...blowB.wind, footL: blowD.hit.footL, footR: blowD.hit.footR, hips: [0, blowD.hit.hips[1], .1], twist: 0, headYaw: 0, lean: -.14 };
  // (his free arm thrown up and out to its own side: forward at his belt, where a swing's wind-up has it, it was in front of the belly the sole lands on)
  const RISE = { ...RISE0, ...A.reach(BK, RISE0, { side: 'L', toward: [-.75, .5, .15], extend: 1, blade: null }) }; // (long: bent as it was on the far side of his last blow, it went up as a bracket)
  standAt(BK, { ...B4, y: GY }, RISE); const hipsB = BK.hips.getWorldPosition(v(0, 0, 0)), belly = hipsB.clone().add(v(0, .2 * HB / 2.3, 0));
  const kickA = A.kick(SW, { side: 'L', tall: clamp((belly.y - GY) / HS, .4, .56) });
  // (BODY_ACTING.md, Known limits round 07, item 4: out of a deep stance the standing foot of a kick goes into the ground.
  //  He is brought up tall onto the standing foot first, and the kick's keys are played without their crouch.)
  const bare0 = ({ y, airborne, ...q }) => ({ ...q, crouch: -.015, armR: GUARD.armR, elbowR: GUARD.elbowR, wristR: GUARD.wristR });
  const bare = p => { const q = bare0(p); standAt(SW, O, q); return { ...q, crouch: q.crouch + A.soleOf(SW, 'R').y - .004 }; }; // (each key lowered by what its standing sole is above the ground: 2-7 cm as the library has them on this body)
  standAt(SW, O, bare(kickA.pose.chamber)); const stand = A.soleOf(SW, 'R');
  const TALL = { ...GUARD, footR: [stand.x / HS, -stand.z / HS, 0], footL: [-.15, -.2, .03], hips: [0, .02, .05], lean: -.04, twist: 0 }; // (the kicking foot already a hand off the ground: it leaves it toe last, and from flat its toe dipped 6 cm under it)
  // where he must stand for the sole to land 3 cm into the front of that belly
  const uK = v(belly.x - Q4.x, 0, belly.z - Q4.z).normalize(), yawK = facing(uK.x, uK.z), rK = rightOf(yawK);
  const REACH_K = kickA.sole.ahead + (BK.spec?.torso?.size?.[2] ?? .3) * (BK.baseScale ?? 1) / 2 - .03;
  const K = { x: belly.x - uK.x * REACH_K - rK[0] * kickA.sole.side, z: belly.z - uK.z * REACH_K - rK[1] * kickA.sole.side, yaw: yawK }, STEP_IN = Math.hypot(K.x - Q4.x, K.z - Q4.z);
  // frames from the mace's contact: under it (-3..1), up and in on the rear foot (1..6: that foot is carried a hand above the
  // ground while the mark goes with it, the other stays where it stands), the knee up (9), the sole on him (10), back (15)
  const CLEAR = duck.keys.at(-1).pose, feet = p => ({ L: p.footL ?? [-.16, .13, 0], R: p.footR ?? [.16, -.14, 0] });
  const stepIn = f => { const k = ease((f - 1) / 5), p = A.blendPose(CLEAR, TALL, k, SW), a = feet(CLEAR), b = feet(TALL); return { ...p, footR: [lerp(a.R[0], b.R[0], k), lerp(a.R[1], b.R[1], k), .05 * Math.sin(PI * k)] }; };
  const kickKeys = [{ f: 6, pose: TALL }, ...kickA.keys.slice(1, -1).map(k => ({ ...k, f: k.f + 10, pose: bare(k.pose) })), { f: 19, pose: { ...TALL, footL: [-.15, -.2, .045] }, ease: 'smooth' }, { f: 26, pose: GUARD, ease: 'smooth' }]; // (the kicking foot is set down from a hand above the ground: brought straight to the stance its toe dipped 8 cm under it)
  const hero4 = t => { const f = (t - T_BACK) / F; if (f >= 20) return alive(keyed(SW, kickKeys, f), t, smooth(20, 26, f)); if (f >= 6) return keyed(SW, kickKeys, f); if (f > 1) return stepIn(f); if (f > duck.keys[0].f) return keyed(SW, duck.keys, f); return guardLive(t); };
  const mark4 = t => { const k = ease(((t - T_BACK) / F - 1) / 5); return { x: lerp(Q4.x, K.x, k), z: lerp(Q4.z, K.z, k), yaw: lerp(YAW_E, yawK, k) }; };
  // the heavy: his answer starts on the frame the sole lands (a beat's `answer`), folded over it and driven back two paces
  // (folded over the sole, the mace brought down in front of him, its head still up: low on a long arm it was in the ground)
  // (his mace arm is flung out to his own side, the head up and out: brought down in front of him, or carried at a guard after, its head lay on the hero's chest and face for the 0.8 s the shot holds: the second build's frames, 43.7-44.53 s)
  const K_BODY = A.addPose({ ...RISE, armL: B_GUARD.armL, elbowL: B_GUARD.elbowL }, { lean: .4, spine: .3, headPitch: .25, hips: [0, -.1, .02], twist: -.1 }), KICKED = { ...K_BODY, ...A.reach(BK, K_BODY, { toward: [.75, -.5, .15], extend: .86, blade: [.7, .6, -.2] }) };
  const HUNCHED = A.carryArm(BK, A.addPose(PB.ready, { lean: .34, spine: .2, headPitch: .25, hips: [0, -.04, .1] }), { toward: [.55, -.8, .1], extend: .85, blade: [.55, .7, -.25] });
  const heavy4 = A.act(BK, { base: bGuardLive, leads: A.SWING_LEAD, beats: [blowD.beat(T_BACK, { name: 'the mace: backhand', anticipation: 6, hold: 5, settle: 0 }),
    { name: 'the mace goes up again', at: T_KICK - 3 * F, hit: RISE, anticipation: 0, top: 0, strike: 4, hold: Infinity, over: .03, sink: 0, swing: true, show: false },
    { name: 'kicked', at: T_KICK, answer: true, react: 3, hit: KICKED, hold: 7, settle: 9, then: t => alive(HUNCHED, t, 2) }] });
  const DRIVEN = 1.3, bMark4 = t => { const k = 1 - (1 - clamp((t - T_KICK) / (11 * F))) ** 2; return { ...B4, x: B4.x + uK.x * DRIVEN * k, z: B4.z + uK.z * DRIVEN * k }; };
  function kick(t) {
    if (t > T_KICK) grounded(BK, bMark4(t), heavy4(t), t, { skid: t < T_KICK + 11 * F }); else play(BK, bMark4(t), heavy4(t), t); // (driven back on his toes: they were 10 cm in the ground)
    play(SW, mark4(t), hero4(t), t);
  }
  events.push({ t: T_KICK + 2 * F, kind: 'skid', at: [B4.x + uK.x * .3, GY, B4.z + uK.z * .3], dir: [uK.x, uK.z], strength: .5, n: 5, low: .3, size: .45, away: [0, 1] });

  // ---------------------------------------------------------------- 5 and 6: thrown (the older way), and down where he stands
  // the same cut three times, each on a soldier who has his weapon up to strike: on the upper arm and chest, the
  // blade's middle 6 cm in him, the point past his far shoulder
  const R1 = { x: 15.4, z: -40, yaw: EAST }, R2 = { x: 15.4, z: -37.65, yaw: EAST }, IN = .06; // (R2: clear of where the first man falls: 65 cm nearer him the hero stood on his head)
  const cutB = A.swing(SW, { plane: 'diagonalR', tall: .72 }), cutC = A.swing(SW, { plane: 'level', tall: .68 });
  const victim = (fig, sw, R, seed, TURNED = .6) => { // where he stands for the blade's middle to meet his near side, and what he is doing
    const P = A.posesFor(fig), half = (fig.spec?.torso?.size?.[0] ?? .5) / 2 * (fig.baseScale ?? 1), [x, z] = off(R, sw.meet[0] - (half - IN), sw.meet[2]);
    // (his chest is turned to his weapon side, as a man's is who winds up a blow, his eyes on the hero: folded or fallen forward he goes down BESIDE the hero, not onto him)
    const mark = { x, z, yaw: facing(R.x - x, R.z - z) + TURNED }, UP = A.addPose(P.cheer, { lean: -.04, headYaw: -TURNED * .5 }); // (his weapon straight up on a long arm: held back over his head for a blow (overheadWind) it lay in his own back plate for the frames the check reads)
    // (until he raises it, what he holds is back over his sword shoulder, ready to strike: held ready ahead of him it crossed the hero's chest a pace away, the first 8 frames of each shot of the second build; across his chest it went through his own head)
    const READY = A.carryArm(fig, A.addPose(P.ready, { lean: .08, hips: [0, 0, .03], headYaw: -TURNED * .8 }), { toward: [.45, -.7, .25], extend: .8, blade: [.35, .85, -.4] });
    return { fig, P, mark, UP, READY, base: A.idle(seed, { base: READY, kinds: ['shiftFoot', 'glance'], period: 1.4 }) };
  };
  const T_B = CUT.thrown + 13 * F, T_F = CUT.fold + 13 * F, T_K = CUT.knees + 13 * F;
  const LOWERED = A.carryArm(SW, A.addPose(front(PS.ready), { headPitch: -.2, headYaw: .2, hips: [0, 0, -.02] }), 'low'), lowLive = A.idle(73, { base: LOWERED, kinds: ['glance', 'shiftFoot'], period: 1.1 });
  // (a pace from the man he is about to cut, his sword is held upright: at the guard's own angle its point was in that man's face for the first 8 frames of each shot)
  const HIGH = A.carryArm(SW, front(PS.ready), 'guard', { blade: [.3, .9, .3] }), highLive = t => alive(HIGH, t);
  const cutBeat = (sw, t, name, o = {}) => A.act(SW, { base: highLive, leads: A.SWING_LEAD, beats: [sw.beat(t, { name, anticipation: 5, hold: 5, settle: 8, ...o })] });
  const hero5 = cutBeat(cutB, T_B, 'the cut that throws'), hero6 = cutBeat(cutB, T_F, 'the cut: he folds'), hero7 = A.act(SW, { base: highLive, leads: A.SWING_LEAD, beats: [cutC.beat(T_K, { name: 'the cut: over backwards', anticipation: 5, hold: 4, settle: 6 }),
    // ... and the act ends in a move, not in a guard held for a second and a half: the sword comes down to his side and he looks at the two men
    { name: 'the sword lowered', at: T_K + 26 * F, wind: A.addPose(GUARD, { lean: -.05, hips: [0, -.01, .02] }), hit: LOWERED, anticipation: 4, top: 0, strike: 7, hold: 2, settle: 6, over: .03, sink: 0, then: lowLive }] }); // (he is back on guard 9 frames after it: the man is on his knees by 4 and bows where the hero's lunge was)
  // (the same cut in three shots, on purpose: what the shots compare is what it does to the man)
  const raise = (V, t) => ({ name: 'his weapon goes up', at: t - 3 * F, wind: A.addPose(V.READY, { lean: .12, hips: [0, 0, .06] }), hit: V.UP, anticipation: 4, top: 0, strike: 5, hold: Infinity, over: .03, show: false });
  // BEFORE: as Act III throws a man: back a metre and a half with his feet off the ground, then down on one knee
  const V0 = victim(M0, cutB, R1, 41), DOWN0 = A.addPose(V0.P.kneelBeside, { lean: -.2, headPitch: .5, armL: [-.6, -.5], elbowL: .4, armR: [-.2, .7], elbowR: .5 });
  const man0 = A.act(M0, { base: V0.base, beats: [raise(V0, T_B), { name: 'thrown', at: T_B + 3 * F, wind: A.addPose(V0.UP, { hips: [0, -.03, .1], lean: -.1 }), hit: V0.P.recoil, anticipation: 1, top: 0, strike: 2, hold: 5, settle: 8, then: DOWN0, show: false }] });
  const awayB = fwdOf(R1.yaw);
  function thrown(t) {
    play(SW, R1, hero5(t), t);
    const k = 1 - (1 - clamp((t - T_B) / (9 * F))) ** 2, hop = Math.sin(clamp((t - T_B) / (7 * F)) * PI);
    play(M0, { ...V0.mark, x: V0.mark.x + awayB[0] * 1.5 * k, z: V0.mark.z + awayB[1] * 1.5 * k, y: GY + .16 * hop }, hop > .05 ? { ...man0(t), airborne: true } : man0(t), t, { skid: t > T_B && t < T_B + 12 * F });
  }
  events.push({ t: T_B + 7 * F, kind: 'skid', at: [V0.mark.x + 1.2, GY, V0.mark.z], dir: [1, 0], strength: .5, n: 5, low: .3, size: .45, away: [0, 1] });
  // AFTER: nothing of him moves before the blade is on him; he is down within a body's height of where he stood, with no
  // frame in the air; what he held leaves his hand two frames after the blow and lies where it falls
  const V1 = victim(M1, cutB, R1, 43), V2 = victim(M2, cutC, R2, 47);
  const man1 = A.act(M1, { base: V1.base, beats: [raise(V1, T_F)] }), man2 = A.act(M2, { base: V2.base, beats: [raise(V2, T_K)] });
  const fall1 = A.collapse(M1, { at: T_F, kind: 'fold', from: t => man1(t), mark: V1.mark, dir: [.5, -1], ground: GY, drop: true });
  // (the second goes over BACKWARDS, a stumbled step and then down: on his knees (kind 'knees') he bowed into the hero's lunge, and from the side the two were one lump)
  const fall2 = A.collapse(M2, { at: T_K, kind: 'back', from: t => man2(t), mark: V2.mark, dir: [1, -.25], ground: GY, drop: true });
  events.push(...fall1.events, ...fall2.events);
  /** What a man held, from the frame it leaves his hand: down A.dropPath, turned onto its flat as it lands, lying in `set`. */
  function dropped(fig, fall, tLet, dir, far) {
    const W = fig.props.weapon, hand = W.parent, home = { p: W.position.clone(), q: W.quaternion.clone(), s: W.scale.clone() };
    const r = A.resolve(fig, {}, fall(tLet)); fig.poseFn(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true);
    const pos = W.getWorldPosition(v(0, 0, 0)), quat = W.getWorldQuaternion(new T.Quaternion()), scale = W.getWorldScale(v(1, 1, 1));
    const path = A.dropPath({ from: { pos, quat }, at: tLet, ground: GY, dir, frames: 9, far }), end = path(tLet + 9).quat;
    // (dropPath lays its length level; a flat thing must also come to rest on its flat, not on its edge)
    const len = v(0, 1, 0).applyQuaternion(end), flat = v(0, 0, 1).applyQuaternion(end), up = v(0, 1, 0), want = up.clone().addScaledVector(len, -up.dot(len)).normalize();
    const rollBy = Math.atan2(v(0, 0, 0).crossVectors(flat, want).dot(len), flat.dot(want)), laid = new T.Quaternion().setFromAxisAngle(len, rollBy).multiply(end);
    return t => {
      const d = path(t);
      if (!d) { if (W.parent !== hand) { hand.add(W); W.position.copy(home.p); W.quaternion.copy(home.q); W.scale.copy(home.s); } return; }
      if (W.parent !== set) set.add(W);
      const k = clamp((t - tLet) / (9 * F)); W.position.copy(d.pos); W.position.y = Math.max(d.pos.y, GY + .04); W.quaternion.copy(quat).slerp(laid, ease(k)); W.scale.copy(scale);
    };
  }
  // (the second man's axe leaves his hand on the blow itself, and falls away from the hero toward the lens: let go two frames later, his arms going over
  //  had already flung it at the hero, flat first (check-film-grips, 47.33 s), and it flew on into him: 10 cm from his chest at 47.5 s)
  const LET2 = T_K, drop1 = dropped(M1, fall1, T_F + 2 * F, [.2, 1], .5), drop2 = dropped(M2, fall2, LET2, [.55, .85], .5);
  // (BODY_ACTING.md, Known limits round 08: collapse() is written for a man struck in a narrow stance. Struck with his weapon up and his feet
  //  apart, a knee is up to 21 cm under the ground on the way to kneeling; and lying on his face the toes of his boots are 6 cm in it. Here a
  //  man going down is lifted by whatever is under the ground on that frame, and lies with his knees a little bent, his toes off the ground.)
  // (on his face his arms lie along his sides: the library's arms, still forward as he folded, went 35-60 cm into the ground: check-film-solids, 46.42 s on)
  const FACE_ARMS = { armL: [-.22, -.3], elbowL: .08, armR: [-.22, .3], elbowR: .08, twist: 0 };
  const lain = p => (p.lie === 'front' ? { ...p, ...FACE_ARMS, kneeL: Math.max(p.kneeL ?? 0, .34), kneeR: Math.max(p.kneeR ?? 0, .26), lean: 0, spine: 0, headPitch: 0 } : p.lie === 'back' ? { ...p, kneeL: 0, kneeR: 0, headPitch: Math.min(p.headPitch ?? 0, 0) } : p);   // (2026-12-16: flat, his head level: the library's lean .2, spine .1 and head pitch .15 tipped a face-down man's head end 22 cm into the ground) // (on his back his legs are straight: with the library's bent knee his heel is 12 cm in the ground)
  /** ... and as he goes over onto his face, his arms go to his sides with him (from 0.9 of the way down). */
  const tuck = (fig, fall, p) => { if (fall.kind !== 'fold' || p.lie) return p; const k = smooth(.9, 1.45, Math.abs(p.fly ?? 0)); return k > 0 ? A.blendPose(p, { ...p, ...FACE_ARMS }, k, fig) : p; };
  // (the last frame before he is flat is the pitched body 14 degrees short of lying, its root 12 cm above the boots, which auditActing reads as boots that far under the ground: he is laid flat that one frame sooner)
  const downed = (fig, fall, t) => { const p = fall(t); return grounded(fig, {}, lain(tuck(fig, fall, !p.lie && Math.abs(p.fly ?? 0) > 1.1 ? fall(Math.max(t + F, fall.flat + 1e-4)) : p)), t); };
  function fold(t) {
    play(SW, R1, hero6(t), t);
    if (t <= T_F) play(M1, V1.mark, man1(t), t); else downed(M1, fall1, t);
  }
  function knees(t) {
    play(SW, R2, hero7(t), t);
    downed(M1, fall1, t);                                                  // the man of the last shot lies where he fell
    if (t <= T_K) play(M2, V2.mark, man2(t), t); else downed(M2, fall2, t);
  }

  // ---------------------------------------------------------------- the director of the act
  const PARTS = [['point', point], ['chain', chain], ['dodge', dodge], ['kick', kick], ['thrown', thrown], ['fold', fold], ['knees', knees]];
  const partAt = t => PARTS.findLast(([k]) => t >= CUT[k] - 1e-9) ?? PARTS[0];
  function direct(t) {
    partAt(t)[1](t);
    setProps(t); drop1(t >= CUT.fold ? t : -1); drop2(t >= CUT.knees ? t : -1);
  }
  /** Outside the act: what it moved is put back (a sword in its hand), so no other act sees it. */
  function away() { drop1(-1); drop2(-1); }

  // ---------------------------------------------------------------- the lenses: from the yard's open side, each found for the pose its shot is about
  const SIDE = { facing: PI, side: 'front' };
  const C = {
    point: (() => { standAt(SW, { ...P1, y: GY }, JAB); return frameFor(SW, { ...SIDE, size: .6, height: .9, fov: 36, weapon: 1, margin: .05, x: -.25, also: [[CX + .75, GY + .1, CZ], [CX, GY + TOP + .12, CZ]] }); })(),
    chain: (() => { standAt(SW, { ...P2, y: GY }, cuts[0].hit); return frameFor(SW, { ...SIDE, side: -24, size: .66, height: .75, fov: 38, weapon: 1, margin: .05, also: [[CX2, GY + .1, CZ2 - .9], [CX2 + .9, GY + .1, CZ2], [CX2, GY + TOP2 + .12, CZ2]] }); })(),
    dodge: (() => { standAt(SW, { ...Q, y: GY }, GUARD); standAt(BK, { ...BQ, y: GY }, blowA.wind); return frameFor([SW, BK], { ...SIDE, side: 20, size: .58, height: 1.3, fov: 36, weapon: 1, margin: .04, also: [[Q4.x + .75, GY + .1, Q4.z], [Q4.x + .75, GY + 2.2, Q4.z], [E.x, GY + .1, E.z + .5]] }); })(), // (20 degrees round toward the heavy and a little higher: square to the line, the turn took the hero off it straight away from the lens and the mace's head was drawn on his face (the second build, 41.67 s): 82 px apart, now 120)
    kick: (() => { standAt(SW, { ...K, y: GY }, bare(kickA.pose.out)); standAt(BK, { ...B4, y: GY }, RISE); return frameFor([SW, BK], { ...SIDE, side: Math.atan2(-uK.z, -uK.x) * 180 / PI, size: .62, height: .8, fov: 36, weapon: 1, margin: .04, also: [[Q4.x - uK.x * .4, GY + .1, Q4.z - uK.z * .4], [Q4.x - uK.x * .4, GY + 1.95, Q4.z - uK.z * .4], [B4.x + uK.x * (DRIVEN + .5), GY + .1, B4.z + uK.z * (DRIVEN + .5)]] }); })(),
    thrown: (() => { standAt(SW, { ...R1, y: GY }, cutB.hit); standAt(M0, { ...V0.mark, y: GY }, V0.UP); return frameFor([SW, M0], { ...SIDE, size: .56, height: .9, fov: 36, weapon: 1, margin: .05, also: [[V0.mark.x + 1.9, GY + .1, V0.mark.z], [V0.mark.x + 1.9, GY + 1.2, V0.mark.z]] }); })(),
    knees: (() => { standAt(SW, { ...R2, y: GY }, cutC.hit); standAt(M2, { ...V2.mark, y: GY }, V2.UP); return frameFor([SW, M2], { ...SIDE, size: .6, height: .5, fov: 38, weapon: 1, margin: .05, also: [[V2.mark.x + 2.9, GY + .1, V2.mark.z], [V2.mark.x + 2.9, GY + .6, V2.mark.z]] }); })(), // (where he will lie is inside the picture)
  };
  const cams = {
    basicsPoint: pushIn(() => C.point, { from: T_CUT, rate: .035, arc: 1.5 }),
    basicsChain: pushIn(() => C.chain, { from: T_CUTS[1], rate: .05, arc: -5 }),
    basicsDodge: pushIn(() => C.dodge, { from: T_BLOWS[1], rate: .03, arc: 2 }),
    basicsKick: pushIn(() => C.kick, { from: T_KICK, rate: .05, arc: -4 }),
    basicsThrown: pushIn(() => C.thrown, { from: T_B, rate: .04, arc: 1.5 }),
    basicsFold: pushIn(() => C.thrown, { from: T_F, rate: .05, arc: -2 }),
    basicsKnees: pushIn(() => C.knees, { from: T_K, rate: .03, arc: 3 }),
  };
  const shot = (key, name, cam, subject) => ({ at: CUT[key], scene: 'basics', name, cam: cams[cam], look: 'goldenHour', subject });
  const shots = [
    shot('point', 'VII: a point beside a cut, on one cane', 'basicsPoint', SW),
    shot('chain', 'VII: four cuts in four planes, no guard between', 'basicsChain', SW),
    shot('dodge', 'VII: a lean, a turn, a step: out of the way of a mace', 'basicsDodge', [SW, BK]),
    shot('kick', 'VII: a duck, a step in and a kick; the answer to it', 'basicsKick', [SW, BK]),
    shot('thrown', 'Before: a body thrown by a blade', 'basicsThrown', [SW, M0]),
    shot('fold', 'VII: down where he stands: folded', 'basicsFold', [SW, M1]),
    shot('knees', 'VII: down where he stands: over backwards', 'basicsKnees', [SW, M2]),
  ];

  // ---------------------------------------------------------------- what the acting check is told
  // (a cut is a swing: its arm is long at the contact and the blade is in the arm's line there, but it goes on through,
  //  so it is not a pose that is held; the chained cuts and the mace's swings are at the exchange tempo)
  const named = (perf, who, o = {}) => perf.actions(who, who.props.tip).map((a, i) => ({ ...a, ...o, ...(typeof o.each === 'function' ? o.each(perf.beats[i], i) : {}) }));
  // auditActing reads a POSE THAT IS HELD: is the arm long, is the blade in its line when the fist stops, does the lens see it across its
  // view through the hold, does it stop without whipping past. A cut is not held: it meets and goes on through. So every cut here says
  // reach: false and show: false (the check prints both as not-checked) and what is true of each cut is measured in report() instead.
  const CUT_SAYS = { reach: false, show: false };
  const actions = [
    ...named(pointer, SW, { thrust: true, size: .5, inside: 1 }),
    ...named(cutter, SW, CUT_SAYS).map(a => ({ ...a, at: slow.film(a.at) })), ...named(chained, SW, { ...CUT_SAYS, idle: true }),
    ...named(heavy3, BK, CUT_SAYS), ...named(heavy4, BK, CUT_SAYS).slice(0, 1),
    ...named(hero5, SW, CUT_SAYS), ...named(hero6, SW, CUT_SAYS), ...named(hero7, SW, CUT_SAYS).map(a => (a.name === 'the sword lowered' ? { ...a, idle: true } : a)),
  ];
  const times = { CUT, S_POINT, S_CUT, T_POINT: slow.film(S_POINT), T_CUT, SLOW: [S_CUT - F, S_CUT - F + 15 * F], T_CUTS, T_BLOWS, T_BACK, T_KICK, T_THROWN: T_B, T_FOLD: T_F, T_KNEES: T_K, FLAT1: fall1.flat, FLAT2: fall2.flat, LET1: T_F + 2 * F, LET2, end: CUT.end };

  /** The numbers a viewer would count, on the figures as they are posed here (the study prints them; the delivery quotes them). */
  function report() {
    const out = [], P = v(0, 0, 0), say = s => out.push(s), cm = x => (x * 100).toFixed(0);
    let caneLine = y => v(CX, y, CZ);
    // 1: the point, and the cut's middle
    direct(times.T_POINT + 3 * F); SW.updateMatrixWorld(true); { const tip = tipOf(SW), arm = A.armOf(SW, 'R'); say(`point: the tip is ${cm(Math.hypot(tip.x - CX, tip.z - CZ) - CANE_W / 2)} cm from the cane's face at ${(tip.y - GY).toFixed(2)} m; elbow ${arm.elbow.toFixed(0)} deg, blade ${arm.line.toFixed(0)} deg off the forearm`); }
    const onCane = (t, y) => { direct(t); SW.updateMatrixWorld(true); const a = fistOf(SW), b = tipOf(SW), d = b.clone().sub(a), c = caneLine(0).sub(a); c.y = 0; const dh = v(d.x, 0, d.z), k = clamp(c.dot(dh) / dh.lengthSq(), -1, 2), p = a.clone().addScaledVector(d, k), cl = caneLine(0); return { k, miss: Math.hypot(p.x - cl.x, p.z - cl.z), y: p.y - GY, arm: A.armOf(SW, 'R') }; };
    { const m = onCane(T_CUT, 0); say(`cut (${cutA.plane}, step ${stepA.toFixed(2)}): the cane crosses the blade ${m.k.toFixed(2)} of its length from the fist, ${cm(m.miss)} cm off its line, at ${m.y.toFixed(2)} m (cut at ${(CUT_H * HS).toFixed(2)}); elbow ${m.arm.elbow.toFixed(0)}, blade ${m.arm.line.toFixed(0)} off the forearm; the point ${cm((1 - m.k) * A.heldLength(SW))} cm past the cane`); }
    caneLine = y => v(CX2, y, CZ2); T_CUTS.forEach((t, i) => { const m = onCane(t, 0); say(`chain ${i + 1} (${CHAIN[i][0]}): the cane crosses the blade ${m.k.toFixed(2)} from the fist, ${cm(m.miss)} cm off its line, at ${m.y.toFixed(2)} m (cut at ${(CHAIN[i][1] * HS).toFixed(2)}); turned ${((yaws[i] - EAST) * 180 / PI).toFixed(1)} deg`); });
    // 3: each dodge: the first frame he moves, and how near the mace's head comes to his head and chest
    const parts = fig => [fig.head.localToWorld(v(0, .25, 0)), fig.chest.getWorldPosition(v(0, 0, 0)), fig.hips.getWorldPosition(v(0, 0, 0))];
    const segDist = (p, a, b) => { const ab = b.clone().sub(a), k = clamp(p.clone().sub(a).dot(ab) / ab.lengthSq()); return a.addScaledVector(ab, k).distanceTo(p); };
    const dodgeRow = (name, tc, dir) => { let first = null, near = Infinity, nearF = 0, base = null;
      for (let n = -8; n <= 6; n++) { dir(tc + n * F); SW.updateMatrixWorld(true); BK.updateMatrixWorld(true); const ps = parts(SW); if (!base) base = ps; else if (first === null && ps.some((q, i) => q.distanceTo(base[i]) > .03)) first = n;
        for (const q of ps) { const d = segDist(q, along(BK, .45), tipOf(BK)); if (d < near) { near = d; nearF = n; } } }
      say(`${name}: first moves on frame ${first} (the strike begins at -3, the contact is 0); the mace comes no nearer than ${cm(near)} cm to the middle of his head, chest or hips (frame ${nearF})`); };
    SWINGS.forEach(([, kind], i) => dodgeRow(`dodge: ${kind}`, i < 3 ? T_BLOWS[i] : T_BACK, direct));
    // 4: the kick: the standing sole on every frame, where the kicking sole is, and the answer's first frame
    { let lo = Infinity, hi = -Infinity, slide = 0, last = null; for (let n = -4; n <= 9; n++) { direct(T_KICK + n * F); SW.updateMatrixWorld(true); const s = A.soleOf(SW, 'R'); lo = Math.min(lo, s.y - GY); hi = Math.max(hi, s.y - GY); if (last) slide = Math.max(slide, Math.hypot(s.x - last.x, s.z - last.z)); last = s; }
      direct(T_KICK); SW.updateMatrixWorld(true); BK.updateMatrixWorld(true); const sole = A.soleOf(SW, 'L'), hip = BK.hips.getWorldPosition(P.clone());
      say(`kick: the standing sole is ${cm(lo)} to ${cm(hi)} cm from the ground over frames -4..+9 (he stands on it from -4) and slides at most ${cm(slide)} cm a frame; the kicking sole lands ${(sole.y - GY).toFixed(2)} m up, ${cm(Math.hypot(sole.x - hip.x, sole.z - hip.z))} cm from the middle of his hips`);
      let first = null, base = null; for (let n = -4; n <= 5; n++) { direct(T_KICK + n * F); BK.updateMatrixWorld(true); const ps = parts(BK); if (n === -1) base = ps; else if (base && first === null && ps.some((q, i) => q.distanceTo(base[i]) > .01)) first = n; }
      say(`answer: the kicked man first moves on frame ${first} after the contact (0 is the contact)`); }
    // 5, 6: thrown and down: frames in the air, how far, flat by
    const downRow = (name, fig, tc, dir, mark) => { let air = 0, far = 0, flat = null, first = null, base = null; for (let n = -3; n <= 40; n++) { dir(tc + n * F); fig.updateMatrixWorld(true); const hp = fig.hips.getWorldPosition(P.clone()), low = A.lowestOf(fig) - GY; if (n === -1) base = parts(fig); else if (base && n >= 0 && first === null && parts(fig).some((q, i) => q.distanceTo(base[i]) > .02)) first = n; if (n > 0) { if (low > .1) air++; far = Math.max(far, Math.hypot(hp.x - mark.x, hp.z - mark.z)); if (flat === null && fig.head.getWorldPosition(P.clone()).y - GY < .3 * HS) flat = n; } }
      say(`${name}: first moves on frame ${first}; ${air} frame(s) with nothing within 10 cm of the ground; the hips travel ${(far / HS).toFixed(2)} of a body's height; the head under 0.3 of it on frame ${flat}`); };
    downRow('thrown (before)', M0, T_B, direct, V0.mark); downRow('fold', M1, T_F, direct, V1.mark); downRow('over backwards', M2, T_K, direct, V2.mark);
    for (const [name, sw, tc, fig] of [['thrown', cutB, T_B, M0], ['fold', cutB, T_F, M1], ['the man who goes over backwards', cutC, T_K, M2]]) { direct(tc); SW.updateMatrixWorld(true); fig.updateMatrixWorld(true); const mid = along(SW, .5), c = fig.chest.getWorldPosition(P.clone()), arm = A.armOf(SW, 'R'); say(`cut on ${name}: the blade's middle is ${cm(Math.hypot(mid.x - c.x, mid.z - c.z))} cm from the middle of his chest across, ${(mid.y - GY).toFixed(2)} m up; elbow ${arm.elbow.toFixed(0)}, blade ${arm.line.toFixed(0)} off the forearm`); }
    away();
    return out;
  }

  return { direct, away, shots, cams, times, actions, events, set, props, setProps, cast: [SW, BK, M0, M1, M2], parts: { pointer, cutter, chained, heavy3, heavy4, hero5, hero6, hero7, man0, man1, man2, fall1, fall2, cutA, cuts, blows: [...blows, blowD], kickA, dodges: [...DODGES, duck], lenses: C }, marks: { P1, P2, Q, E, Q4, BQ, B4, K, R1, R2, V0: V0.mark, V1: V1.mark, V2: V2.mark, cane: [CX, CZ], cane2: [CX2, CZ2] }, report };
}
