// The moves and the cameras of the body-acting skill test (film/guides/BODY_ACTING.md), apart from its set, its cast's
// costumes and its light, so the same performance can be drawn two ways: by the film (bodyActingFilm.js, in a browser)
// and by film/scripts/acting-strip.mjs (film/guides/tests/BODY_ACTING/study.mjs: box figures, no browser, every frame
// in seconds). Everything a body does here comes from src/cinema/cineActing.js; nothing here knows how a figure is
// dressed or drawn.
//
// Act VII (round 08: a point beside a cut, a run of cuts, dodges, a kick, going down where one stands) is written in
// bodyActingBasics.js and joined on here: its shots, its director (direct.basics), its canes (props) and `set`.
//
//   createMoves(cast, { GY, pose }) -> { direct: { line, command, run, fall, blow, arms, basics }, cams, shots, times, actions,
//                                        landings, groups, events, before, marks, hung }
//   cast: { rook (the captain), brakk (the heavy), kes (the duellist), oda (the shield-bearer), fenn (the archer),
//           guards: [four soldiers] }, each a rigged figure, armed (fig.props.weapon and fig.props.tip) before this
//           is called: the poses are fitted to each one's build (cineActing.posesFor)
//   pose(fig, w, t, q): how the caller poses a figure at a sample w = { x, z, yaw, phase, stride, run } with keys q
//           (the director's act(), or poseFigure on the ground)
//   hung(fig): what hangs on a figure for cineActing.follow (its cape, plume, scabbard), the caller's to give
import * as T from 'three';
import * as A from '../cineActing.js';
import { route } from '../cineGait.js';
import { hitStop, impactCam, frameFor, pushIn, truck } from '../cineCamera.js';
import { T as AT } from './bodyActingStory.js';
import { createBasics } from './bodyActingBasics.js';

const { POSES } = A;
const PI = Math.PI, F = 1 / 30;
const v = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const facing = (dx, dz) => Math.atan2(-dx, -dz);

export function createMoves({ rook, brakk, kes, oda, fenn, guards }, { GY = 3, pose, hung = fig => (fig.props?.cape ? [fig.props.cape] : []) }) {
  // the library fitted to each build: broad shoulders, pauldrons, a long sword
  // (where two of these bodies carry a thing on the shoulder: clear of a big pauldron, a long blade further out)
  // (round 05: in the dip before the order the blade hangs from the fist in the plane of the swing, not back behind him:
  //  the lens sees it full length from the first frame of the raise, and it then trails the arm on the arm's own path)
  const PR = A.posesFor(rook, { reaches: { commandDip: { R: { toward: [.62, -1, -.5], extend: .94, blade: [.5, -.8, -.2] } } } }), PB = A.posesFor(brakk, { aims: { shoulderArms: { R: { hand: [.3, .72, .12], blade: [.28, .82, -.5] } }, slamWind: { R: { hand: [.02, .99, -.16], blade: [.42, .55, -.72] } } },
    reaches: { hunch: { R: { toward: [.3, -1, .4], extend: .98, blade: [.22, -.24, .94] } } } }); // (round 03: 15 degrees less cock: in the 3 frames of the strike the haft folded back onto the gauntlet that holds it)
  const PK = A.posesFor(kes, { aims: { shoulderArms: { R: { hand: [.25, .67, .13], blade: [.22, .74, -.63] } } } }), PO = A.posesFor(oda), PG = guards.map(g => A.posesFor(g));
  /** Pose a figure from a cineActing pose at a mark (or a pose that carries its own place). */
  const play = (fig, mark, p, t, extra) => { const r = A.resolve(fig, mark, p); pose(fig, r, t, extra ? { ...r.q, ...extra } : r.q); return r; };
  /** ... with what hangs on it following (cape, plume: cineActing.follow). */
  const playHung = (fig, mark, perf, t) => { const parts = hung(fig); if (parts.length) A.follow(fig, tt => play(fig, typeof mark === 'function' ? mark(tt) : mark, perf(tt), tt), t, { parts }); else play(fig, typeof mark === 'function' ? mark(t) : mark, perf(t), t); };
  /** What hangs on a figure at rest (a stretch that shows the rig by itself). */
  const rest = fig => { for (const h of hung(fig)) { const p = h.part ?? h; p.rotation.set(-.04, 0, 0); for (const c of h.chain ?? p.userData?.chain ?? []) c.rotation.set(0, 0, 0); } };
  const events = []; // dust: landing().events and the skids, for createDust

  // ---------------------------------------------------------------- Act I: the line-up (about the origin, facing +z)
  // five silhouettes at three heights, shoulder to shoulder and staggered in depth so they overlap from the dolly: a
  // scout low behind her bow, a soldier half behind his shield, the captain hip-shot, the duellist with her long sword
  // on her shoulder, the heavy leaning in over his mace. Each has two gestures a lens can see, every 2-3 s.
  const LINE = [fenn, kes, rook, oda, brakk];
  // (2026-12-16, the scout's INTO: five men 1.25-1.45 m apart, each with a blade, a mace or a board at his side, had a blade 12 cm in a neighbour's forearm
  //  and a board 10 cm in the heavy's: every pair is now 1.5-1.7 m apart, so a reach, a blade and a board clear the next man by 0.1 m)
  const LMARK = [[-3.2, .9, .3], [-1.7, -.2, -.12], [-.2, .4, .04], [1.5, -.3, -.12], [3.2, .5, -.26]].map(([x, z, dy]) => ({ x, z, yaw: PI + dy }));
  const BASES = [
    { ...POSES.crouchReady, wristL: [POSES.crouchReady.wristL[0], 1.45, POSES.crouchReady.wristL[2]] }, // the flat of the bow to the front
    PK.shoulderArms,                             // the long sword on her shoulder
    PR.heroStand,                                // his sword arm hanging long, the point low ahead of his toes (round 04: it hung at 126 degrees)
    A.blendPose(PO.ready, PO.shieldBrace, .6),   // half behind his shield
    PB.hunch,
  ];
  const IDLES = A.lineup(5, 7, { bases: BASES, kinds: [['hitch', 'lookDown'], ['reseat', 'hitch'], ['chinUp', 'glance'], ['hitch', 'shiftFoot'], ['heft', 'lookDown']], looks: [1, -1, 1, 1, -1],
    arms: [[1, .8], [.4, .1], [.4, 1], [.7, .7], [1, .8]], // (how much each elbow gives: less for a fist on a hip, a blade on a shoulder, a shield)
    // Round 05 (the user: 'a sword on the shoulder ... and the shield arm still hold one angle for seconds'): an arm that carries goes on
    // living under what it carries (idle's carry): her blade keeps its line on the pauldron while the elbow under it opens and closes, and
    // every couple of seconds she lifts it and lays it down again ('reseat'); a fist on a hip is not parked either; his board tips with his weight
    carry: [null, { R: 'rest', L: 'rest' }, { L: 'rest' }, { L: 'board', R: 'rest' }, null] });
  const STIFF = { wristR: [-1.7, 0, 0], wristL: [-1.7, 0, 0] }; // the rig by itself; only the blades turned out of the arms
  function line(t) {
    LINE.forEach((f, i) => {
      if (t < AT.line) { pose(f, { ...LMARK[i], phase: 0, stride: 0 }, t, { wristR: STIFF.wristR, ...(f.props.shield ? {} : { wristL: STIFF.wristL }), breathe: 0 }); rest(f); } // (a shield is left to the rig's own carry at the side)
      else playHung(f, LMARK[i], tt => IDLES[i](tt - AT.line + 3), t);
    });
  }

  // ---------------------------------------------------------------- Act II: the order (a rock one block high at 32, 2)
  // the lens at his knees, 1.73 m from him (the reference: he is 105% of the frame's height, cut at mid-thigh; round
  // 02 filmed him from 3.47 m at 51%); he faces it from the rock, his men whole figures at the lower left, on a bank
  // as high as his rock, 10-13 m beyond the lens (from the low ground a lens at his knees sees only their heads)
  const ROCK = [32, 2], CAM_0 = [31.28, GY + 1.55, 3.57], ROOK_C = { x: ROCK[0], z: ROCK[1], yaw: facing(CAM_0[0] - ROCK[0], CAM_0[2] - ROCK[1]) };
  // Round 06 (the user, 2026-11-26 16:06, on round 05's raise paused at 8.700 s: "the arm is pointing up but the sword is
  // tilted side ways as if the sword is going to fall out of the hand ... study carefully how the pillager swing his
  // sword ... and show a similar sword swing move"). The raise to a straight point with a blade that trailed it is gone.
  // In its place, the swing the reference's captain makes (shot 16, frames 1030-1067, read frame by frame in
  // outputs/skill-tests/body-acting/round-05/critic/REVIEW.md and again by the builder of round 06):
  //   the stand     bowed over the lens, the free hand out at it, the sword hanging by his thigh along a folded arm
  //   the raise     the arm goes out through his side with the blade hanging straight down behind it (2 frames), and
  //                 up (4 frames): the blade 55-90 degrees behind the travelling arm, in the plane of the swing
  //   the fist stops beside the top of his helmet, the elbow out to the side, the blade still 35-45 degrees behind;
  //                 the free arm is thrown out on that frame
  //   the cock      the hand turns the sword over at an even 14-16 degrees a frame for 5 frames, THROUGH the arm's line,
  //                 to 25-30 degrees past it, back over his head; the fist stays, the trunk goes on back, the chin up
  //   held 2-3 frames; out to the side, the blade still up; down into both hands at the belly in 2 frames, the point
  //                 still up; the crouch over it, his eyes on the lens
  // ... and then the order itself, which a captain's swing is the wind-up of: out of the crouch the blade is levelled at
  // the enemy on a STRAIGHT arm, arm and blade one line on the frame the fist stops (the user's first note stands), and
  // swept down as he leans to his men. Every blade of the swing is written in the world (holdBlade) with its flat to the
  // lens, and act() turns the hand from one to the next (swing, cock): nothing eases into the arm's line after the fist
  // has stopped, and nothing turns in a hand that does not turn (the fists turn with the wrists: ironFigure wristFists).
  const T_RAISE = AT.command + .7, T_COCKED = T_RAISE + 5 * F, T_HANDS = T_RAISE + 13 * F, T_POINT = T_HANDS + 12 * F, T_DOWN = T_POINT + 19 * F;
  // (the row of men stands 3.4 m nearer the rock than in round 05, so they are a fifth to a quarter of the picture's height behind him, as the reference's are; the lens of their own shot moves with them)
  const ROW = [1.5, 3.0];
  const BANK_Y = GY + 1, SOLDIER_C = [[30.86, -7.71], [28.98, -9.79], [26.73, -12.04], [23.99, -14.51]].map(([x, z]) => ({ x: x + ROW[0], z: z + ROW[1], y: BANK_Y, yaw: facing(ROCK[0] - x - ROW[0], ROCK[1] - z - ROW[1]) }));
  const standAt = (fig, mark, p) => { const r = A.resolve(fig, mark, p); fig.poseFn(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true); };
  const ORDER_ROLL = -.06;
  // a pose of the swing: the body, the sword arm reached (the elbow folded to a side of its own where it is folded), the
  // blade set in the world by its angle in the plane of the swing (0: level out to his sword side, 90: up, over 90: tipped
  // back over his head; `fwd` leans it toward the lens), the free arm
  const FLAT = [0, 0, 1], bodyOnly = ({ armL, armR, elbowL, elbowR, wristL, wristR, shrugR, shrugL, liftR, liftL, ...b }) => b;
  const bl = (deg, fwd = 0) => [Math.cos(deg * PI / 180), Math.sin(deg * PI / 180), fwd];
  const sw = (body, R, blade, L = null) => { let p = { ...body, ...A.reach(rook, body, { blade: null, ...R }) }; if (L) p = { ...p, ...A.reach(rook, p, { side: 'L', blade: null, ...L }) }; return A.holdBlade(rook, p, { blade, flat: FLAT }); };
  const HR = rook.height * (rook.baseScale ?? 1), fistOf = p => { standAt(rook, { x: 0, z: 0, yaw: 0, y: 0 }, p); const q = rook.handR.getWorldPosition(v(0, 0, 0)); return [q.x / HR, q.y / HR, -q.z / HR]; };
  const SL = bodyOnly(PR.commandSlouch), UPB = bodyOnly(PR.commandRaise);
  // the stand: bowed over the lens and looking down at it, the fist at his belt, the blade hanging past his thigh along the forearm, the free hand out at the lens
  const B_STAND = { ...SL, lean: .42, spine: .16, twist: -.08, tilt: -.05, headYaw: .04, headRoll: .08, headPitch: .14 };
  // (the fist at his belt on a folded arm, the point low and out past his thigh at 33 degrees below level: the reference's hangs at 65, but its frame takes in his hips; ours ends at his thighs so that the cocked sword and his men are whole in the same picture, and a blade that hung steeper would be under it)
  const STAND = sw(B_STAND, { toward: [.36, -1, .2], extend: .78 }, bl(-33, .06), { toward: [-.14, -.34, 1], extend: 1 });
  // the arm out through his side, level and open, the blade hanging straight down from the fist; the trunk starts up, the free hand is drawn in
  const OUT_LOW = sw(A.addPose(A.blendPose(B_STAND, UPB, .28, rook), { headPitch: .04 }), { toward: [1, .03, .06], extend: .992, via: 'side' }, bl(-82, .03), { toward: [-.3, -.55, .75], extend: .78 });
  // the fist beside the top of his helmet, the elbow out to the side, the blade 40 degrees behind the forearm; upright; the free arm thrown out, straight
  const B_UP = { ...UPB, lean: -.03, spine: -.02, twist: .1, tilt: .04, headPitch: .12, headRoll: -.05, headYaw: -.05, hips: [-.01, -.01, .03] };
  const UP = sw(B_UP, { toward: [.3, 1, .02], extend: .94, elbow: [1, -.3, -.1] }, bl(34), { toward: [-1, .04, .22], extend: .985 });
  // cocked: the fist where it stopped, the blade turned over through the arm's line and 25-30 degrees past it, back over his head; the trunk 10 degrees back, the chin up, the free arm risen
  const B_COCK = { ...UPB, lean: -.17, spine: -.07, twist: .16, tilt: .07, headPitch: .26, headRoll: -.08, headYaw: -.1, hips: [-.02, -.02, .03] };
  const COCKED = sw(B_COCK, { at: fistOf(UP), elbow: [1, -.42, -.12] }, bl(116, .25), { toward: [-1, .2, .2], extend: .985 }); // (the blade leans a little toward the lens, which looks up at it: square to the view it is seen full length)
  // out to the side: the arm level and long, the blade still pointing up behind the hand; the sword shoulder forward, the head down, the free hand coming down in front of the belly
  const B_OUT = { ...UPB, lean: .02, spine: .02, twist: .3, tilt: -.03, headPitch: -.06, headRoll: .04, headYaw: -.16, hips: [.01, 0, .05] };
  const OUT = sw(B_OUT, { toward: [1, -.1, .16], extend: .975, via: 'side' }, bl(50, .05), { toward: [.18, -.8, .6], extend: .7 });
  // down into both hands at the belly, the point still up and out; then the crouch over it, his eyes on the lens
  const B_HANDS = { ...SL, lean: .2, spine: .08, twist: .12, tilt: -.02, headPitch: .02, headRoll: .04, headYaw: -.04, hips: [.01, .02, .09] };
  const HANDS = { ...sw(B_HANDS, { at: [.09, .5, .3], elbow: [.8, -.6, -.3] }, bl(46, .22)), twoHand: 1 };
  const B_CROUCH = { ...SL, lean: .47, spine: .12, twist: .06, tilt: -.04, headPitch: .3, headRoll: .06, headYaw: 0, hips: [.01, .035, .17] };
  const CROUCH = { ...sw(B_CROUCH, { at: [.11, .45, .42], elbow: [.8, -.6, -.3] }, bl(41, .3)), twoHand: 1 }; // (the blade passes outside his sword shoulder: a blade across the face of a man whose eyes are on the lens hides the one thing the crouch is for)
  // (the crouch is the wind-up of what comes next: the sword drawn across to his other hip, the chest turned after it)
  const COIL = { ...sw(A.addPose(B_CROUCH, { twist: -.22, lean: .03, hips: [-.02, -.01, .03], headYaw: -.2 }), { at: [.05, .42, .4], elbow: [.7, -.6, -.4] }, bl(52, .32)), twoHand: 1 };
  // The lens (the reference's: at his knees, looking up 20-25 degrees, a slow drift, no tilt for the sword): found for
  // the cocked pose AND for the blade out to the side, the whole blade inside the picture in both, his men whole
  // behind him (frameFor weapon: 1, also: the men); the further of the two is the lens. A sword cocked beside the head
  // tops out about a metre above it, where a sword on a straight arm at the sky tops out 1.9 m above the shoulder: he
  // is larger in the picture than round 05's order could be.
  // (the lens is a forearm above his feet: from there the blade that hangs by his thigh in the stand, the point of the cocked sword, the blade out to
  //  the side and his men's feet are all inside ONE picture, which does not have to tilt for any of them: he is posed cocked, and the points of the
  //  other blades are given to frameFor as points that must be inside too)
  const tipIn = p => { standAt(rook, { ...ROOK_C, y: GY + 1 }, p); return rook.props.tip.getWorldPosition(v(0, 0, 0)); };
  const TIPS = [tipIn(STAND), tipIn(OUT)];
  standAt(rook, { ...ROOK_C, y: GY + 1 }, COCKED); guards.forEach((g, i) => standAt(g, SOLDIER_C[i], PG[i].restStand));
  const C_HOLD = frameFor(rook, { size: 1, side: 'front', height: .32, fov: 52, weapon: 1, x: .3, also: [...guards, ...TIPS], margin: .03, tilt: ORDER_ROLL * 180 / PI });
  const CAM_C = C_HOLD.pos.toArray(), LOOK_C = C_HOLD.look.clone();
  // the order: pointed out across the frame at the enemy, to his sword side and 30 degrees above level: over the heads of
  // his men; arm and blade one line ACROSS the lens's view
  const LEVEL_0 = { ...PR.commandRaise, ...A.reach(rook, PR.commandRaise, { toward: [1, .62, .18], extend: 1, blade: 'arm', flat: [0, 0, 1], via: 'side' }), ...A.reach(rook, PR.commandRaise, { side: 'L', toward: [-.35, -1, .1], extend: .8, blade: null }), tilt: -.1, twist: -.3, headYaw: -.5 };
  const LEVEL = A.sameFlat(rook, COIL, A.showToLens(rook, LEVEL_0, { mark: { ...ROOK_C, y: GY + 1 }, eye: CAM_C, arm: true }));
  // ... swept down: the cut ends with the arm long and the point low ahead (a sweep does not end in a bracket)
  const SWEEP = A.sameFlat(rook, LEVEL, A.carryArm(rook, A.addPose(PR.commandSlouch, { twist: .34, headYaw: -.3, lean: .1, hips: [0, .03, .03] }), 'low', { blade: [.35, -.2, .92] }));
  const crouched = t => A.addPose(CROUCH, { spine: -.03 * Math.sin((t - T_HANDS) * 9), headPitch: .03 * Math.sin((t - T_HANDS) * 7), hips: [0, 0, .012 * Math.sin((t - T_HANDS) * 9)] });
  const captain = A.act(rook, {
    // (the stand lives by its own small moves, not by a beat: he breathes, the free hand's elbow gives, his head is on the lens)
    base: t => A.addPose(STAND, { spine: -.03 * Math.sin(t * 2.1 + 1), shrugR: .01 * Math.sin(t * 2.1 + 1), shrugL: .01 * Math.sin(t * 2.1 + 1), headYaw: .05 * Math.sin(t * 1.9), headPitch: -.04 * Math.sin(t * 1.3), armL: [.07 * Math.sin(t * 1.6), 0], elbowL: .12 + .1 * Math.sin(t * 2.3), elbowR: .07 * Math.sin(t * 1.7 + .5), hips: [.012 * Math.cos(t * 2.1 + 1), 0, 0] }),
    beats: [
      // shot 16, frames 1040-1053: the arm out (the reference: in one frame; here over 5, slow at first: the Theater has no blur, and a wind-up of 5 frames is what the check asks of any action), up in 4, the hand turning the sword over for 5 more, held
      { name: 'the sword swung up', at: T_RAISE, wind: OUT_LOW, hit: UP, anticipation: 5, top: 0, strike: 4, hold: 7, settle: 4, over: 0, sink: .02, cock: { to: COCKED, frames: 5 }, then: COCKED },
      // frames 1054-1061: out to the side with the blade still up (4 frames, the first of them slow), down into both hands in 2, and the crouch over it
      { name: 'into both hands', at: T_HANDS, wind: OUT, hit: HANDS, anticipation: 4, top: 0, strike: 2, hold: 0, settle: 4, over: 0, sink: 0, swing: true, fold: true, reach: false, then: crouched },
      // the order: out of the crouch the blade is levelled at the enemy on a straight arm, arm and blade one line on the frame the fist stops
      { name: 'the sword levelled', at: T_POINT, wind: COIL, hit: LEVEL, anticipation: 4, top: 0, strike: 4, hold: 9, settle: 6, over: .02, give: .15, swing: true, fold: true, then: LEVEL },
      // ... and the hold ends in a move: the sword swept down as he leans to his men
      { name: 'the sword swept down', at: T_DOWN, wind: A.sameFlat(rook, LEVEL, A.addPose(LEVEL, { armR: [.3, .1], lean: -.06 })), hit: SWEEP, anticipation: 5, top: 0, strike: 5, hold: Infinity, over: .06, show: false, swing: true },
    ],
    // (the forearm and the wrist start with the arm: the blade of a swing is not a frame behind its own fist)
    leads: { ...A.LEAD, fore: .6, wrist: .6 },
    // (keepIn: every blade of the swing is written where it is meant to be; the rig's last guard, which turns a held thing 17 or 34 degrees about the fist when a corner of it nears the body, would pop the sword for a frame as two hands close on its hilt)
    life: t => ({ headYaw: .1 * Math.sin(t * 2.6 + 1) * smooth(T_COCKED, T_COCKED + .2, t), headRoll: .03 * Math.sin(t * 1.7), twist: .04 * Math.sin(t * 2.1), spine: -.02 * Math.sin(t * 3.3), keepIn: true }),
  });
  // the men, on the bank (one block up: y is theirs), in a row that recedes to the left of the captain's view, 3 m
  // from man to man. Placed for two lenses: from the captain's they are whole figures 15-20% of the frame high in its
  // lower left, clear of his body (the lens looks a little to his left: he stands right of the middle, as the
  // reference's captain does); from the lens in front of them (command2, 10 m off, square to the row) there is more
  // than a metre of clear picture between any two
  const EYE2 = [20.5 + ROW[0], BANK_Y + .35, -3.3 + ROW[1]];
  const ANSWER = [7, 16, 11, 22], ANSWER2 = [9, 17, 12, 22]; // frames after the captain's beats (the raise, the sweep down): never together
  // four men, four answers, each ending in its own rest (BA-09: not four copies with an arm up)
  const soldiers = guards.map((g, i) => {
    const P = PG[i], rest = [P.restStand, A.mirrorPose(POSES.restStand), P.hunch, P.heroStand][i], look = { headPitch: .2 };
    const base = A.idle(31 + i * 7, { base: A.addPose(i === 1 ? A.carryArm(g, { ...rest, armL: [-.1, -.1], elbowL: .25 }, { toward: [.12, -1, .42], extend: .78, blade: [.15, -.45, .85] }) /* (his sword carried at the hip, folded: a carry stays folded) */ : rest, look), kinds: ['shiftFoot', 'adjust'], energy: .7, ...(i === 1 ? { carry: 'R' } : {}) });
    const t1 = T_RAISE + ANSWER[i] * F, t2 = T_DOWN + ANSWER2[i] * F, every = [12, 14, 11, 13][i] * F;
    const up = (k, d) => A.addPose(P.cheer, { armR: [-.07 * k, .05 * k], tilt: k % 2 ? -.06 : .05, twist: .08 * (k - 1.5), ...d });
    const dip = p => A.addPose(p, { armR: [-.45, .3], elbowR: 1.45, hips: [0, .01, .12], lean: .14, headPitch: -.14 }); // (a raised fist is pumped by its elbow: folded 85 degrees, punched straight again)
    const SHOUT = { ...P.recoil, lean: -.3, spine: -.18, twist: 0, headPitch: .42, armR: [.7, 1.25], elbowR: .25, wristR: [-2.5, 0, .3], armL: [.7, -1.25], elbowL: .25, hips: [0, -.05, .06] };
    const SHAKE = { ...P.overheadWind, lean: -.14, headPitch: .3, headRoll: .1, grip2: [.34, .075] }; // (round 06: the palm 3 cm lower under the haft: the fists are cubes now (ironFigure wristFists) and the haft lay in the top of this one)
    // the second shout, in the men's own shot: turned to that lens, the sword straight up in the fist (aimed for this body), the free arm thrown wide
    const SH2 = A.addPose({ ...SHOUT, armR: P.cheer.armR, elbowR: P.cheer.elbowR, wristR: P.cheer.wristR, shrugR: .07 }, { tilt: .04, headYaw: .2, turn: -.7, lean: .1 }), SHOUT2 = i === 1 ? { ...SH2, ...A.reach(g, SH2, { toward: [.15, 1, .16], extend: 1, blade: [.04, 1, .18], via: 'front' }) } : SH2;
    const LOWERED = { ...A.addPose(P.ready, { lean: .08, headPitch: .16, hips: [0, .01, .04] }), twoHand: 1 }; // both hands stay on the haft
    // what each man does in the shot of his own is turned for the lens that films it (EYE2: command2's)
    const toLens2 = (p, o) => A.showToLens(g, p, { mark: SOLDIER_C[i], eye: EYE2, arm: true, ...o }); // (the whole straight arm, so arm and blade stay one line)
    const AT_THEM = { ...P.challenge, turn: -.5, headYaw: -.3 };
    // (round 05: the man who shouts goes back to a guard that lives: its elbow gives under the sword and he re-seats it; it stood at 110-113 degrees for 64 frames)
    const RDY = A.carryArm(g, P.ready, 'guard'), READY1 = A.idle(47 + i, { base: RDY, kinds: ['reseat', 'glance'], period: 1.2, carry: 'R' }); // (round 06, RDY: his fist beats his chest from the guard, the sword's fist ahead of his belt: folded up by the shoulder, the guard of a sword held under it stands in his pauldron)
    const beats = [
      // the sword punched up and pumped a third of his height, then rested on the shoulder
      [{ name: 'cheer', at: t1, wind: P.cheerWind, hit: up(0), strike: 5, hold: 6, settle: 4, then: dip(up(0)) }, /* (round 05: up in 5 frames, as the order is; in 4 the fist stepped more than an arm's length in one frame) */ { name: 'second cheer', at: t2, wind: { ...P.cheerWind, ...A.reach(g, P.cheerWind, { toward: [.5, -.75, -.6], extend: .96, blade: [.8, -.12, .55] }) }, hit: up(2, { hips: [0, .02, 0] }), hold: 5, settle: 4, then: dip(up(2)) }, // (the arm swung down long and back before it is punched up again: 88 degrees at the elbow, 33, 5)
        ...[1, 2, 3].map(n => ({ name: 'pump', at: t2 + n * every, wind: dip(up(n)), hit: up(n + 1, { headPitch: .08 }), anticipation: 4, top: 0, strike: 3, hold: 4, settle: 5, over: .2, then: n === 3 ? P.heroStand : dip(up(n)) }))],
      // a shout with both arms thrown wide and the body bent back, then the fist beaten on the chest
      [{ name: 'shout', at: t1, wind: P.cheerWind, hit: SHOUT, hold: 8, settle: 6, thrust: false, across: true, then: READY1 }, /* (round 06, across: his arms are thrown wide with the sword 40 degrees off the arm, on purpose: said to the check, which would ask a straight arm for a blade in its line) */ // (thrust: false: arms thrown wide, not a point driven along its own line) { name: 'second shout', at: t2, wind: A.addPose(P.ready, { lean: .2, hips: [0, 0, .08] }), hit: SHOUT2, hold: 7, settle: 6, then: READY1 }, // (turned to the lens that films him, the sword thrust up this time: a blade thrown out toward a lens is a dot)
        ...[1, 2].map(n => ({ name: 'pump', at: t2 + (n + .5) * every, wind: A.addPose(RDY, { armL: [.3, -.5], elbowL: .6 }), hit: A.addPose(RDY, { armL: [.9, .25], elbowL: 2.1, lean: -.06, headPitch: .2 }), anticipation: 3, top: 0, strike: 3, hold: 3, settle: 4, then: READY1 }))],
      // the axe shaken overhead in both hands, then let down in front of him
      [{ name: 'the axe up', at: t1, wind: A.addPose(P.hunch, { hips: [0, 0, .02], lean: .1, twist: -.3, armR: [-.7, .15], wristR: [.85, 0, 0] }), hit: SHAKE, anticipation: 6, top: 1, strike: 5, hold: 7, settle: 7, over: .05, then: LOWERED }, // ... and let down in front of him until the next order
        ...[0, 1, 2, 3].map(n => ({ name: 'pump', at: t2 + n * every, wind: n ? A.addPose(SHAKE, { tilt: n % 2 ? .14 : -.14, twist: n % 2 ? .2 : -.2, hips: [n % 2 ? .02 : -.02, 0, .05], turn: -.7 }) : A.addPose(LOWERED, { hips: [0, 0, .06], lean: .1 }), hit: A.addPose(SHAKE, { tilt: n % 2 ? -.12 : .12, twist: n % 2 ? -.18 : .18, lean: -.06, turn: -.7 }) /* (turned to the lens: the haft across its view) */, anticipation: 4, top: 0, strike: 3, hold: 3, settle: 4, over: .1, then: n === 3 ? P.hunch : A.addPose(SHAKE, { hips: [0, 0, .04], turn: -.7 }) }))],
      // the blade levelled at the enemy with a stamp forward, then beaten flat on the open hand
      [{ name: 'the point', at: t1, wind: P.thrustWind, hit: AT_THEM, anticipation: 6, top: 1, strike: 4, hold: 9, settle: 6, over: .03, then: P.ready }, { name: 'second point', at: t2, wind: P.thrustWind, hit: toLens2(A.addPose(AT_THEM, { lean: .1, hips: [0, .04, .03] }), { keep: .15 }), anticipation: 5, top: 1, strike: 3, hold: 11, settle: 6, over: .03, then: P.ready }, // (over .03: a straight arm with a blade on it is a long lever, and a point that swings 20 degrees past its mark is not a point)
        ...[1, 2].map(n => ({ name: 'pump', at: t2 + (n + .6) * every, wind: P.thrustWind, hit: A.addPose(AT_THEM, { lean: .05 * n, hips: [0, .02 * n, .02], headPitch: .1 }), anticipation: 4, top: 0, strike: 3, hold: 4, settle: 5, then: n === 2 ? P.ready : P.thrustWind }))],
    ][i];
    const mine = { anticipation: 5, top: 1, strike: 4, over: .04 }; // (a straight arm with a metre of blade on it is a long lever: 0.16 of overshoot swung the point half a metre past the pose)
    return A.act(g, { base, beats: beats.map(b => ({ ...mine, ...b })), life: t => (t > t1 ? { headYaw: .16 * Math.sin(t * 2.3 + i * 1.9), headRoll: .05 * Math.sin(t * 1.7 + i), spine: -.025 * Math.sin(t * 3.1 + i), armR: [.1 * Math.sin(t * 6.5 + i * 2), .04 * Math.cos(t * 5 + i)], armL: [.08 * Math.sin(t * 5.5 + i), 0] } : {}) });
  });
  function command(t) {
    playHung(rook, ROOK_C, captain, t);
    guards.forEach((g, i) => play(g, SOLDIER_C[i], soldiers[i](t), t));
  }

  // ---------------------------------------------------------------- Act III: the run and the slam (along z = 20)
  const RZ = 20, X_TK = -14, X_LAND = -9.2, T_TK = AT.run2 + .5, AIR = 16, T_SLAM = T_TK + AIR * F, T_HIT = T_SLAM + 2 * F, EAST = -PI / 2, SPEED = 6.4; // the feet touch at T_SLAM; the mace lands two frames later, as the body reaches its lowest
  const heavyRoute = route([[AT.run - 1.8, X_TK - SPEED * (T_TK - AT.run + 1.8), RZ], [T_TK, X_TK, RZ], [T_TK + 1.4, X_TK + 9, RZ]], { leg: brakk });
  const slamStop = hitStop([{ t: T_HIT, weight: 3, stop: 2 * F }]);
  const SLAM_LOW = A.addPose(PB.slamHit, { hips: [0, 0, .04], lean: .04 });
  // (round 04: both arms long at the slam, as the reference's are at frame 1150; it was 85 degrees at the elbow)
  const SLAM_HIT = { ...PB.slamHit, ...A.reach(brakk, SLAM_LOW, { toward: [-.14, -.42, .9], extend: .985, blade: [0, -.25, .968] }) };
  const ON_SHOULDER = { armR: PB.shoulderArms.armR, elbowR: PB.shoulderArms.elbowR, wristR: PB.shoulderArms.wristR }; // the mace over his pauldron
  const RUN_IN = { ...POSES.runStride, ...ON_SHOULDER }; // the last stride, the mace still on his shoulder
  // a long flat leap (0.32 of his height under the feet over 1.9 heights), the body thrown at the man it lands on
  const heavyLeap = A.leap(brakk, { at: T_TK, from: [X_TK, RZ], to: [X_LAND, RZ], air: AIR, apexH: .32, pre: 3, run: RUN_IN, airPose: POSES.leapArch, crouch: PB.slamHit, low: SLAM_LOW,
    into: A.idle(77, { base: A.addPose(PB.ready, { lean: .1, hips: [0, 0, .05] }), kinds: ['heft', 'glance'], period: 1.2 }), reach: A.addPose(POSES.reach, { kneeL: .3, kneeR: .28 }), slide: 12, rise: 10, speed: 1.4, ground: GY, yaw0: EAST, pitch: [.34, -.2, .3] });
  const WIDE_TWIST = -.7; // the chest turned to the lens, so the spread of the arms is across the view
  // shot 18: arms flung wide as he leaves the ground (6 frames), both fists straight up over the head (4), cocked
  // back behind it while the knees tuck (4), down in 4: three beats on the arms, so the hang never repeats a frame
  const ARMS_WIDE = { lean: -.06, spine: -.1, twist: WIDE_TWIST, headPitch: .2, armR: [.5, 1.4], elbowR: .25, wristR: [-2.6, 0, .2], armL: [.5, -1.4], elbowL: .3, twoHand: 0 };
  const ARMS_UP = { ...PB.slamWind, lean: -.08, spine: -.06, headPitch: .3, armR: [3.05, .08], elbowR: .06, wristR: [-2.55, 0, 0] };
  const heavy = A.act(brakk, { base: heavyLeap, parts: ['torso', 'arm', 'fore', 'wrist', 'head'], beats: [
    { name: 'arms wide', at: T_TK + 5 * F, wind: A.addPose(RUN_IN, { armL: [.3, -.3], armR: [-.3, .3] }), hit: ARMS_WIDE, anticipation: 2, top: 0, strike: 3, hold: 1, settle: 0, over: .1, sink: .2, then: ARMS_WIDE },
    { name: 'arms up', at: T_TK + 10 * F, wind: A.addPose(ARMS_WIDE, { armR: [-.1, .1], armL: [-.1, -.1] }), hit: ARMS_UP, anticipation: 1, top: 0, strike: 3, hold: 0, settle: 0, over: .06, sink: .3, then: ARMS_UP },
    { name: 'the slam', at: T_HIT, wind: PB.slamWind, hit: SLAM_HIT, anticipation: 3, top: 1, strike: 3, hold: 10, settle: 10, drift: .12, over: 0, sink: 0 }, // the ground stops it dead
  // after the blow his head comes up to the man he has put down, and his back heaves
  ], life: t => { const u = (t - T_HIT) * 30; return u > 2 ? { headPitch: .3 * (1 - Math.exp(-(u - 2) / 6)), headYaw: -.12 * (1 - Math.exp(-(u - 2) / 9)), spine: -.04 * Math.sin((u - 2) / 30 * 2 * Math.PI * 1.6) } : {}; } });
  const RUNNERS = A.groupRun(4, 11);
  // three behind him, 2-4 m to both sides and at different depths, so each one's stride can be read
  const followerRoutes = [[-4.5, 16.6], [-7.5, 23.2], [-11, 15.4]].map(([lag, z], i) => route([[AT.run - 1.8, X_TK - 5.8 * (T_TK - AT.run + 1.8) + lag, z], [T_TK + 2.4, X_TK + 5.8 * 2.4 + lag, z], [T_TK + 4, X_TK + 5.8 * 4 + lag, z]], { leg: guards[i] }));
  // the man he lands on: sees it coming (his guard up for 9 frames), is under the blow, and is thrown off his feet
  const RAIDER = { x: X_LAND + 1.75, z: RZ, yaw: PI / 2 }, PV = PG[3];
  const GUARD_UP = { ...PV.shieldHigh, armL: [.9, -.3], elbowL: .9, armR: [2.3, .5], elbowR: .9, wristR: [-1.6, 1.2, -.9], headPitch: .5, lean: -.14, hips: [0, -.03, .16] };
  const DOWN = A.addPose(PV.kneelBeside, { lean: -.2, headPitch: .5, armL: [-.6, -.5], elbowL: .4, armR: [-.2, .7], elbowR: .5 });
  const raider = A.act(guards[3], {
    base: A.idle(41, { base: PV.ready, kinds: ['shiftFoot', 'glance'], period: 1.4 }),
    beats: [
      { name: 'the guard thrown up', at: T_HIT - 5 * F, wind: A.addPose(PV.ready, { lean: -.12, headPitch: .4, hips: [0, -.04, .06] }), hit: GUARD_UP, anticipation: 5, top: 0, strike: 4, hold: 4, settle: 1, then: GUARD_UP, show: false },
      { name: 'thrown down', at: T_HIT + 3 * F, wind: A.addPose(GUARD_UP, { hips: [0, -.03, .1], lean: -.1 }), hit: PV.recoil, anticipation: 1, top: 0, strike: 2, hold: 5, settle: 8, then: DOWN, show: false },
    ],
    life: t => ({ headYaw: .1 * Math.sin(t * 2.9), spine: -.03 * Math.sin(t * 3.4) }),
  });
  function run(t) {
    const tb = slamStop(t);
    // Round 05 (the user: 'the mace arm in the run ... still hold one angle for seconds'; it rode his shoulder at 125-131
    // degrees for 44 frames): the mace is carried LOW in the fist and that arm pumps like the other, 14 degrees behind to
    // 63 in front every stride, as both of the reference's mace arms do (shot 17, frames 1068-1099; shot 18, 1100-1128).
    // It goes up onto the shoulder only in the last six frames of the run: the wind-up of the leap.
    if (tb < T_TK - 3 * F) { const w = heavyRoute(t), keys = A.runStyle(w, { carry: 'heavy', heavy: 1, steady: 1, wrist: [-1.6, 0, -.8], who: { ...RUNNERS[0], cadence: 1 } }), up = smooth(T_TK - 9 * F, T_TK - 3 * F, tb);
      pose(brakk, w, t, up > 0 ? { ...keys, ...A.blendPose({ armR: keys.armR, elbowR: keys.elbowR, wristR: keys.wristR }, ON_SHOULDER, up) } : keys); brakk.userData.airborne = false; }
    else play(brakk, heavyRoute(Math.min(tb, T_TK)), heavy(tb), t);
    followerRoutes.forEach((r, i) => { const w = r(t); pose(guards[i], w, t, A.runStyle(w, { carry: 'weapon', who: RUNNERS[i + 1] })); });
    if (t >= AT.run2) { // thrown back half his height and more, his feet off the ground for the first frames of it
      const k = 1 - (1 - clamp((tb - T_HIT) / (9 * F))) ** 2, hop = Math.sin(clamp((tb - T_HIT) / (7 * F)) * PI);
      play(guards[3], { ...RAIDER, x: RAIDER.x + 1.5 * k, y: GY + .16 * hop }, hop > .05 ? { ...raider(tb), airborne: true } : raider(tb), t, { skid: tb > T_HIT && tb < T_HIT + 12 * F });
    }
  }
  for (const e of heavyLeap.events) events.push({ ...e, strength: e.strength * 1.4, n: e.kind === 'land' ? 34 : 9 });
  events.push({ t: T_HIT, kind: 'land', at: [X_LAND + 1.5, GY, RZ], dir: [1, 0], strength: 1.5, n: 30 });

  // ---------------------------------------------------------------- Act IV: the fall-in (the yard at 0, -40)
  // he comes down with his limbs spread across the lens (an X the camera sees whole), lands with his back to it,
  // skids, and rises turning on one foot to face it
  const FALL_TO = [.4, -40.4], HEADING = -PI / 2 - .12, T_LAND = AT.fall + 8 * F, CAM_F = [3.1, GY + .4, -36.9];
  const TO_CAM = facing(CAM_F[0] - FALL_TO[0], CAM_F[2] - FALL_TO[1]), YAW_END = TO_CAM + .22, YAW_FALL = TO_CAM + PI - .3; // his back square to the lens: the spread of his arms is across the view
  // the library's X (one arm 45 degrees up, the other 18 down, the legs 61 degrees apart), rolled 27 degrees in the
  // picture so the high arm goes higher: one long diagonal from the low hand to the high one
  const FALL_X = POSES.fall, FALL_ROLL = -.6;
  const fallIn = A.landing(rook, { at: T_LAND, to: FALL_TO, heading: HEADING, speed: 5.4, height: 4, ground: GY, yaw0: YAW_FALL, yaw1: YAW_END, spin: -1, air: FALL_X, crouch: PR.crouchLand, low: PR.slideLow, into: PR.whipWind, hand: 'L', pivot: 'L',
    slide: 9, rise: 8, roll: FALL_ROLL }); // the upper body lags the legs by up to 3 frames, so the skid reads as 10 and the rise as 7 on screen
  // the whip starts while he is still side-on in the last frames of the rise (shot 23: 1343-1344), the pose is held
  // 20 frames while cape and plume swing on, and then he goes somewhere: down into a guard, the point at the lens's side
  const T_WHIP = fallIn.end + 1 * F;
  let HERO = PR.heroPose; // (turned for the lens further down, where the lens is known: arm and blade one line across its view)
  // (round 06: the fist ahead of his belt, not folded up by his shoulder: with the sword held under its guard, the guard's arm, 0.3 m of it each side, stood in his own pauldron there)
  const GUARDED = A.carryArm(rook, A.addPose(PR.ready, { headYaw: -.2, lean: .06, hips: [0, .02, .04] }), 'guard');
  const makeFaller = () => A.act(rook, { base: fallIn, beats: [
    { name: 'the whip round', at: T_WHIP, wind: PR.whipWind, hit: HERO, anticipation: 1, top: 0, strike: 4, hold: 20, settle: 9, over: .08, sink: .05, then: A.idle(19, { base: GUARDED, kinds: ['heft', 'glance'], period: 1.1 }) },
  ], life: t => { const u = t - T_WHIP; return u > 0 ? { headYaw: .12 * Math.sin(u * 3.1), headRoll: .04 * Math.sin(u * 2.3 + 1), spine: -.03 * Math.sin(u * 3.6), shrugR: .012 * Math.sin(u * 3.6), shrugL: .012 * Math.sin(u * 3.6), armL: [.05 * Math.sin(u * 2.7), 0] } : {}; } });
  let faller = makeFaller();
  /** Before: the same fall at an even speed onto straight legs, a knee dip, the sword put up at an even speed. */
  function stiffFall(t) {
    const u = clamp((t - AT.fallBefore - .15) / .6), d = HEADING, x = FALL_TO[0] + Math.sin(d) * 2.4 * (1 - u), z = FALL_TO[1] + Math.cos(d) * 2.4 * (1 - u);
    const dip = clamp((t - AT.fallBefore - .75) / .4), up = clamp((t - AT.fallBefore - 1.2) / .4);
    rook.userData.airborne = u < 1;
    pose(rook, { x, z, yaw: YAW_END, phase: 0, stride: 0 }, t, { y: GY + 3.2 * (1 - u), crouch: .1 * Math.sin(dip * PI), armR: [2.9 * up, .1], wristR: [-1.7 - 1.2 * up, 0, 0], breathe: 0 });
  }
  function fall(t) {
    if (t < AT.fall) { stiffFall(t); rest(rook); }
    else playHung(rook, {}, faller, t);
  }
  // a third of round 02's dust, born behind his heels, under his bent knees for its first 6 frames, none thrown at the
  // lens: the squash is the picture, not the cloud
  { const toLens = [CAM_F[0] - FALL_TO[0], CAM_F[2] - FALL_TO[1]], d = Math.hypot(...toLens);
    for (const e of fallIn.events) events.push({ ...e, n: e.kind === 'land' ? 10 : 4, low: .36, back: .3, size: .55, away: [toLens[0] / d, toLens[1] / d] }); }

  // ---------------------------------------------------------------- Act V: the blow onto the shield (the yard at 30, -40)
  const KES = { x: 29.1, z: -40, yaw: EAST }, ODA = { x: 32.28, z: -40, yaw: PI / 2 };
  const T_THRUST = AT.blow + 1.0, T_BLOW = AT.blow + 2.3;
  const blowStop = hitStop([{ t: T_BLOW, weight: 3, stop: 3 * F }]);
  // a probing thrust the board stops: shorter than a full lunge, the point on the middle of the shield
  const JAB_AT = A.addPose(POSES.lunge, { hips: [0, -.14, -.08], lean: -.1 });
  // Round 04 (the user's note: "the sword is straight out but the elbow is still bent"): cocked and folded in the
  // wind-up, STRAIGHT at full extension with the forearm in line with the blade (thrustArm), then recovered. A straight
  // arm is 0.2 m longer than the bent one was, so the stance stands that much further back: the point stops on the
  // board where it did (2.10 m ahead of her mark)
  const thrustAt = (fig, stance, tipAhead, height) => { let p = stance; const H = fig.height * (fig.baseScale ?? 1);
    for (let n = 0; n < 8; n++) { const q = A.thrustArm(fig, p, [.05, height, 9]), r = A.resolve(fig, { x: 0, z: 0, yaw: 0, y: 0 }, q); fig.poseFn(fig, { ...r, ...r.q }); fig.updateMatrixWorld(true);
      const e = (tipAhead + fig.props.tip.getWorldPosition(new T.Vector3()).z) / H; if (Math.abs(e) < .003 || n === 7) return q; p = A.addPose(p, { footL: [0, e, 0], footR: [0, e, 0], hips: [0, e, 0] }); } };
  const JAB = thrustAt(kes, JAB_AT, 2.10, .6);
  const JAB_WIND = { ...POSES.thrustWind, ...A.aimArm(kes, { ...POSES.thrustWind, armR: [-.3, .35], elbowR: 1.9, wristR: [-2.6, 0, 0] }, { hand: [.27, .47, -.2], blade: [0, .04, 1] }) };
  // fighters between exchanges breathe hard, shift and never park (an idle at full life, small gestures)
  // the lens: three-quarter front of her, low, on her weapon side; BLOW_CAM(t) -> [x, y, z]
  // round 03: on HER side of the pair, never over his shoulder (round 02: his back filled 58-100% of the frame's
  // width for 2.3 s). The angle is measured round the middle of the pair from the way she faces: 90 degrees is side-on
  // on her weapon side, more is behind her. Side-on through the thrust (both whole, in profile); round behind her
  // weapon-side hip and low through the raise, as the reference orbits (her arms and the level blade against the sky,
  // him whole beyond her); back to side-on and in through the strike, so the blade pressed on the board is across the view
  const BC = [30.4, -40], RAISE0 = T_BLOW - 24 * F;
  const blowAngle = t => 1.5 + .07 * smooth(AT.blow, T_THRUST, t) + 1.05 * smooth(RAISE0, T_BLOW - 7 * F, t) - .87 * smooth(T_BLOW - 5 * F, T_BLOW + 2 * F, t) - .1 * smooth(T_BLOW + 12 * F, AT.end, t);
  const blowDist = t => 5.6 + 1.0 * smooth(RAISE0, T_BLOW - 7 * F, t) - 2.0 * smooth(T_BLOW - 5 * F, T_BLOW + 2 * F, t) + .7 * smooth(T_BLOW + 12 * F, AT.end, t);
  const BLOW_CAM = t => { const a = blowAngle(t), r = blowDist(t); return [BC[0] + r * Math.cos(a), GY + .5 - .15 * smooth(RAISE0, T_BLOW - 7 * F, t) + .7 * smooth(T_BLOW - 4 * F, T_BLOW + 6 * F, t), BC[1] + r * Math.sin(a)]; };
  const fighting = (seed, base, carry) => A.idle(seed, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry }); // (a guard stays folded: its elbows give a third of an idle's)
  // after the blow: pressed on the shield 10 frames, then torn away and back into a guard a step off (the hold ends in a move)
  const AWAY = A.addPose(PK.ready, { hips: [0, -.07, .05], twist: -.2, lean: .06, headPitch: .06 });
  const striker = A.act(kes, {
    base: fighting(5, PK.ready),
    beats: [
      { name: 'the thrust', at: T_THRUST, wind: JAB_WIND, hit: JAB, anticipation: 7, top: 2, strike: 3, hold: 6, settle: 7, over: .02, sink: 0, thrust: true, lead: true }, // the board stops the point (round 05, lead: the point is on its line through the strike; one frame before the arm was straight the blade pointed 45 degrees up)
      // shot 19: up in 9 frames, held high for 5 with the blade still travelling, down in 3, pressed 10, then away
      // (the top: two straight arms, the blade level across them and swinging 28 degrees in its 5 frames: topTo)
      { name: 'the overhead blow', at: T_BLOW, wind: { ...PK.overheadLift, grip2: [.34, .07] }, topTo: { ...PK.overheadWind, grip2: [.34, .075] }, hit: PK.overheadHit, /* (round 06: the palm 3 cm lower under the blade: a cube fist is taller than the slab was) */ anticipation: 9, top: 5, strike: 3, hold: 10, settle: 9, sink: .06, then: fighting(6, AWAY) },
    ],
    life: t => (t > T_BLOW ? { headYaw: -.1 * Math.sin((t - T_BLOW) * 3), spine: -.03 * Math.sin((t - T_BLOW) * 4.2) } : {}),
  });
  const GUARD = A.blendPose(PO.ready, PO.shieldBrace, .6);
  const bearer = A.act(oda, {
    base: fighting(9, GUARD, { L: 'board' }),
    beats: [
      { name: 'the parry', at: T_THRUST, wind: A.addPose(GUARD, { hips: [0, -.03, .04], lean: -.05 }), hit: A.addPose(PO.shieldBrace, { hips: [0, .02, 0], armL: [.1, .05] }), anticipation: 5, top: 1, strike: 3, hold: 6, settle: 8, show: false },
      { name: 'under the blow', at: T_BLOW + F, wind: PO.shieldHigh, hit: PO.shieldCrush, anticipation: 8, top: 5, strike: 2, hold: 10, settle: 12, then: fighting(10, A.addPose(GUARD, { hips: [0, -.03, .06], lean: .06 }), { L: 'board' }), show: false },
    ],
    life: t => (t > T_BLOW ? { spine: -.035 * Math.sin((t - T_BLOW) * 4.6), headYaw: .08 * Math.sin((t - T_BLOW) * 2.4) } : {}),
  });
  /** Before: the same blow at an even speed, both ways, from a body that stays upright with its feet together. */
  function stiffBlow(t) {
    const up = clamp((t - AT.blowBefore - .5) / .4), down = clamp((t - AT.blowBefore - .9) / .4), a = 3.0 * up - 1.7 * down;
    pose(kes, { ...KES, x: KES.x + .4, phase: 0, stride: 0 }, t, { armR: [a, -.1], armL: [a, .1], wristR: [-1.7 - 1.2 * clamp(a / 2.5), 0, 0], breathe: 0 });
    pose(oda, { ...ODA, phase: 0, stride: 0 }, t, { armL: [1.15, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], wristR: [-1.7, 0, 0], breathe: 0 });
  }
  function blow(t) {
    if (t < AT.blow) { stiffBlow(t); rest(kes); return; }
    const tb = blowStop(t);
    // she steps back off the shield as she tears the blade away; he gives ground under the blow and comes back up
    const kesAt = tt => { const u = blowStop(tt), back = .5 * smooth(T_BLOW + 12 * F, T_BLOW + 22 * F, u); play(kes, { ...KES, x: KES.x - back }, striker(u), tt, { skid: back > .01 && back < .49 }); };
    const tail = hung(kes); if (tail.length) A.follow(kes, kesAt, t, { parts: tail }); else kesAt(t);
    const k = 1 - (1 - clamp((tb - T_BLOW) / (10 * F))) ** 2, k1 = .12 * (1 - (1 - clamp((tb - T_THRUST) / (6 * F))) ** 2);
    play(oda, { ...ODA, x: ODA.x + k1 + .4 * k }, bearer(tb), t, { skid: (tb > T_BLOW && tb < T_BLOW + 12 * F) || (tb > T_THRUST && tb < T_THRUST + 8 * F) });
  }
  events.push({ t: T_BLOW + F, kind: 'skid', at: [ODA.x + .1, GY, ODA.z], dir: [1, 0], strength: .9, n: 16 });

  // ---------------------------------------------------------------- Act VI: arms, as a scene (the yard at 17, -40; round 05)
  // Round 04 filmed this act as one side shot of 10.8 s: it read as a chart (the review, finding 4), one arm hung at one
  // angle for 311 frames, and nothing showed the user's two examples as they had been. Now it is a drill in the yard, a
  // sergeant and a recruit, in six shots, each with the arm that acts large in the picture:
  //   Before      the user's two examples as round 03 played them: the sword put up at the sky on an elbow bent 62
  //               degrees, a thrust on an elbow bent 83 with the blade 45 degrees off the forearm (declared for the
  //               check: --before must name both as bent-reach)
  //   the salute  the recruit's sword at the sky on a straight arm, the blade trailing it and settling after the fist
  //               has stopped, the free arm thrown the other way 5 frames later (ref shot 16, frames 1041-1052)
  //   the answer  the sergeant beckons, at a gesture's rate: out in 11 frames, curled back in 9 (ref shot 7, 440-452)
  //   the thrust  cocked with the point already on its line, straight in 3 frames, held 8, recovered; the sergeant gives
  //               ground, his free arm thrown back long (ref shot 22, frames 1295-1316)
  //   the lift    both hands, both arms long at the top for 5 frames, the elbows dropping first on the way down
  //               (ref shot 19, frames 1186-1193); the sergeant sets himself beyond
  //   the shove   the sergeant lunges in and shoves him off his blow on a straight arm (folded 120 degrees to 5 in 3
  //               frames), then catches his sword arm by the forearm and steps in on it: the fist stays where it is
  //               and his own elbow folds (the reference has neither)
  // In every shot the arm that is not acting does something too: a carry that lives, or the counter-swing.
  const AB = AT.armsBefore, AR = AT.arms, SW = guards[1], OT = guards[0], PS = PG[1], PO2 = PG[0];
  const HO = OT.height * (OT.baseScale ?? 1);
  const T_SKY = AR + .8, T_BECK = AR + 2.2, T_JAB = AR + 3.6, T_LIFT = AR + 5.3, T_PUSH = AR + 6.45, T_GRAB = T_PUSH + 16 * F;
  const CUT6 = { sky: AR, beck: AR + 1.7, jab: AR + 2.8, lift: AR + 4.55, push: AR + 6.0 };
  // (a pose as the library has it, but with the head to the front: each is looking at the other man)
  const fwd = p => ({ ...p, headYaw: (p.headYaw ?? 0) * .3 });
  const bodyOf = ({ armL, armR, elbowL, elbowR, wristL, wristR, ...b }) => b;
  /** How far ahead of its mark something on a posed figure is, m (the figure stands at the origin facing -z here). */
  const aheadOf = (fig, p, what = fig.props.tip) => { standAt(fig, { x: 0, z: 0, yaw: 0, y: 0 }, p); return -what.getWorldPosition(v(0, 0, 0)).z; };
  const SW_AT = { x: 15.75, z: -40, yaw: EAST };

  // ---- the recruit (his sword arm is on the lens's side of the yard)
  const LOW_S = A.carryArm(SW, fwd(PS.restStand), 'low');
  const GUARD_S = A.carryArm(SW, fwd(PS.ready), 'guard');
  const lowS = A.idle(57, { base: LOW_S, kinds: ['glance', 'shiftFoot'], period: 1.7 });
  const guardS = A.idle(59, { base: GUARD_S, kinds: ['reseat', 'glance'], period: 1.2, carry: 'R' }); // (a guard that lives: its elbow gives under the sword and he re-seats it)
  const hipS = A.idle(61, { base: A.carryArm(SW, fwd(PS.restStand), 'hip'), kinds: ['reseat', 'glance'], period: 1.3, carry: 'R' });    // after the salute: the sword at his hip, the point low, until he is called on
  // the salute: dipped, the sword hanging from the fist in the plane of the swing; then arm, fist and point one upright
  // line, the free arm thrown down and back the other way
  const SKY_WIND = A.carryArm(SW, A.addPose(fwd(PS.cheerWind), { hips: [0, 0, .04] }), { toward: [.35, -1, -.12], extend: .9, blade: [.3, -.42, .86] }); // (round 06: the blade hangs along the forearm, its point a hand above the ground ahead of his toes, and comes up WITH the arm: before, it pointed ahead while the fist was back, 75 degrees off the arm, and through the raise it stood up ahead of a straight arm // (the point stays low AHEAD of him as the fist goes back and up behind his hip: swung back with the arm it passed through the ground)
  const SKY_BODY = fwd(PS.cheer);
  const SKY_0 = { ...A.pointArm(SW, SKY_BODY, [.1, 1, .08], { via: 'front' }), ...A.reach(SW, SKY_BODY, { side: 'L', toward: [-.8, -.55, -.25], extend: .985, blade: null }) };
  // (the lens of the salute, found twice: the arm and its blade are turned to lie across that lens's view, as the order's are)
  const skyLens = p => { standAt(SW, { ...SW_AT, y: GY }, p); return frameFor(SW, { size: .62, side: 'right', height: 'knee', fov: 44, weapon: 1, tilt: 9, margin: .075, x: -.34, also: [[SW_AT.x + 2.25, GY + .1, -40], [SW_AT.x + 2.25, GY + 1.95, -40]] }); }; // (the sergeant, 2.2 m in front of him, is inside the picture too)
  let SKY = SKY_0, C_SKY = null;
  for (let n = 0; n < 2; n++) { C_SKY = skyLens(SKY); SKY = A.showToLens(SW, SKY_0, { mark: { ...SW_AT, y: GY }, eye: C_SKY.pos.toArray(), arm: true, keep: .25 }); }
  C_SKY = skyLens(SKY);
  // the thrust: a jab from a short lunge, the fist cocked beside the ribs with the point already on the line it will travel
  const JAB_S = A.thrustArm(SW, A.addPose(fwd(PS.lunge), { hips: [0, -.14, -.1], lean: -.1 }), [.04, .62, 9]), REACH_S = aheadOf(SW, JAB_S);
  const COCK_S = A.cockArm(SW, fwd(PS.thrustWind), [.02, .04, 1], { from: [.45, -.95, -.3], extend: .66 }); // (the point a little high, the fist a little wide: on the way into the cock the blade crossed the bracer of the arm that holds it)
  // the lift: low in both hands, then both arms straight up, the blade back over his head; down through a high guard,
  // the elbows first (the fists stay up by the shoulder while the elbows drop)
  const LIFT_LOW = { ...A.addPose(GUARD_S, { hips: [0, 0, .1], lean: .16 }), twoHand: 1 };
  const LIFT_AT = { ...fwd(PS.slamWind), lean: -.1, spine: -.05, headPitch: .12, headRoll: 0, tilt: 0 };
  const LIFT_TOP = { ...LIFT_AT, ...A.reach(SW, LIFT_AT, { toward: [-.14, 1, -.1], extend: 1, blade: [0, .5, -.87] }), twoHand: 1 };
  const HIGH_BODY = A.addPose(fwd(PS.ready), { lean: -.06, hips: [0, -.02, .05] });
  const HIGH_GUARD = { ...HIGH_BODY, ...A.reach(SW, HIGH_BODY, { toward: [.3, .3, .62], extend: .5, blade: [.05, .95, -.3] }), twoHand: 1 };
  // shoved off it: thrown back, the sword arm flung up and out, the free arm wide; then his sword arm is caught
  const SHOVED_BODY = { ...bodyOf(fwd(PS.recoil)), twoHand: 0 };
  const SHOVED = { ...SHOVED_BODY, ...A.reach(SW, SHOVED_BODY, { toward: [.7, .4, .45], extend: .93, blade: [.3, .9, -.25] }), ...A.reach(SW, SHOVED_BODY, { side: 'L', toward: [-.9, -.25, .15], extend: .975, blade: null }) };
  const HELD_BODY = A.addPose(bodyOf(fwd(PS.restStand)), { lean: -.1, headPitch: .12, twist: .2, hips: [0, -.03, .03] });
  const HELD = { ...HELD_BODY, ...A.reach(SW, HELD_BODY, { toward: [.26, -.3, 1], extend: .8, blade: [.3, .8, .5] }), ...A.reach(SW, HELD_BODY, { side: 'L', toward: [-.6, -.8, -.2], extend: .985, blade: null }) };
  // ... and forced down: the sergeant bears on it, the recruit bends over his own arm (a hold ends in a move)
  // (in profile to the lens, as the shove is: turned toward it, the two men were one heap and nobody could read who held whom)
  const FORCED_BODY = A.addPose(bodyOf(fwd(PS.restStand)), { lean: .15, spine: .07, headPitch: -.14, hips: [0, .02, .07] });   // (2026-12-16: lean .24 / spine .1 bent his head .55 m forward into the sergeant's, 15 cm of one head in the other)
  const FORCED = { ...FORCED_BODY, ...A.reach(SW, FORCED_BODY, { toward: [.2, -.72, .8], extend: .84, blade: [.5, .3, .8] }), ...A.reach(SW, FORCED_BODY, { side: 'L', toward: [-.8, -.3, -.5], extend: .97, blade: null }) };
  const T_FORCE = T_GRAB + 9 * F, forced = t => smooth(T_FORCE, T_FORCE + 9 * F, t);
  const SHOVE = .28; // m he is driven back
  const lifeS = t => ({ headYaw: .07 * Math.sin(t * 2.3), spine: -.02 * Math.sin(t * 3.1) });
  const salute = A.act(SW, { base: lowS, beats: [
    // (round 06: NO trail. A sword that ends at the sky on a straight arm arrives with the arm: arm, fist and blade are one line on the frame the fist stops,
    //  and what lives in the hold is the arm and the body (give, the breath), never the blade against the arm. Round 05's blade closed on the arm for five
    //  frames after the fist had stopped, and the user read it as a sword falling out of the hand. The elbow is open two frames into the swing; it is lowered
    //  by FOLDING into a guard, the fist past the chest, never as a straight arm turned through 160 degrees)
    { name: 'the sword at the sky', at: T_SKY, wind: SKY_WIND, hit: SKY, anticipation: 5, top: 0, strike: 6, hold: 10, settle: 8, over: .04, give: .2, then: guardS },
  ], leads: { ...A.LEAD, armL: -5, elbowL: -5, elbowR: 2.5 }, life: lifeS });
  const HIP_S = A.carryArm(SW, fwd(PS.restStand), 'hip');
  const bout = A.act(SW, { base: guardS, beats: [
    { name: 'pump', at: CUT6.beck + 5 * F, wind: A.addPose(GUARD_S, { lean: -.03 }), hit: HIP_S, anticipation: 2, top: 0, strike: 4, hold: 3, settle: 4, over: .05, then: hipS }, // the salute done, the sword goes to his hip (out of a guard: an arm comes down from overhead by folding, never as a bracket swung from the shoulder)
    { name: 'pump', at: T_BECK + 22 * F, wind: A.addPose(HIP_S, { lean: .06, hips: [0, 0, .03] }), hit: GUARD_S, anticipation: 4, top: 0, strike: 4, hold: 3, settle: 4, over: .05, then: guardS }, // called on, he comes on guard
    { name: 'the thrust', at: T_JAB, wind: COCK_S, hit: JAB_S, anticipation: 7, top: 2, strike: 3, hold: 8, settle: 8, over: .02, sink: 0, thrust: true, lead: true, then: guardS },
    { name: 'the two-handed lift', at: T_LIFT, wind: LIFT_LOW, hit: LIFT_TOP, anticipation: 6, top: 1, strike: 5, hold: 5, settle: 6, over: .04, give: .15, then: HIGH_GUARD },
    { name: 'shoved', at: T_PUSH + 2 * F, wind: A.addPose(HIGH_GUARD, { lean: .05 }), hit: SHOVED, anticipation: 1, top: 0, strike: 2, hold: 4, settle: 8, over: .08, show: false, reach: false,
      then: t => A.addPose(A.blendPose(HELD, FORCED, forced(t), SW), { lean: .03 * Math.sin(t * 6.3), twist: .05 * Math.sin(t * 4.1), armR: [.05 * Math.sin(t * 7.7), 0], elbowR: .1 * Math.sin(t * 5.9), armL: [.12 * Math.sin(t * 4.3), 0], elbowL: .2 + .2 * Math.sin(t * 3.7), headPitch: .05 * Math.sin(t * 5.1) }) }, // (he strains against the hand that holds him)
  ], life: lifeS });
  const recruit = t => (t < CUT6.beck ? salute(t) : bout(t));
  const swMark = t => ({ ...SW_AT, x: SW_AT.x - SHOVE * smooth(T_PUSH + 1 * F, T_PUSH + 9 * F, t) });

  // ---- the sergeant: his sword long and low in the far hand, his empty left arm on the lens's side does the acting,
  // and the sword arm answers it every time (the counter-swing: back as the other goes out, up into a guard as he gives
  // ground, thrown back as he shoves)
  const man = (body, L, R = 'low', Ro = R === 'low' ? { blade: [.3, -.1, .95] } : {}) => { const q = R.armR ? { ...body, ...R } : A.carryArm(OT, body, R, Ro); return L ? { ...q, ...A.reach(OT, q, { side: 'L', blade: null, ...L }) } : q; };
  const STAND_B = bodyOf(fwd(PO2.restStand)), READY_B = bodyOf(A.addPose(fwd(PO2.ready), { lean: .02 }));
  const standO = A.idle(63, { base: man(STAND_B, { toward: [-.2, -1, .15], extend: .96 }), kinds: ['glance', 'chinUp'], period: 1.5 });
  const BECK_WIND = man(A.addPose(STAND_B, { hips: [0, -.02, .02], twist: .16, lean: -.03 }), { toward: [-.3, -.85, -.3], extend: .62 }); // (the hand drawn back past his hip first: a gesture winds up too)
  const BECK = man(A.addPose(STAND_B, { lean: .06, twist: -.2 }), { toward: [-.06, .1, 1], extend: 1 }, { toward: [.34, -1, -.3], extend: .95, blade: [.3, -.45, .84] }); // the arm out to him at full stretch ...
  const CURL = man(A.addPose(STAND_B, { lean: .02, twist: -.1, headPitch: .1 }), { toward: [-.12, .5, 1], extend: .52 });                                       // ... and the forearm curled back to his own shoulder: "come on"
  // he sets himself for what is coming: the weight low, the open hand up between them, the sword brought up into a guard
  const SET = man(READY_B, { toward: [-.25, -.12, 1], extend: .7 }, 'guard');
  const setO = A.idle(65, { base: SET, kinds: ['shiftFoot', 'glance'], period: 1.1, energy: .7, alive: 1.3, carry: { R: 'rest', L: 'rest' } });
  // he gives ground under the point: the hips back, the chest back, the free arm thrown back long, the sword swung out wide
  const GIVEN = man(A.addPose(bodyOf(fwd(PO2.recoil)), { lean: .14, headPitch: -.22, spine: .08 }), { toward: [-.65, -.2, -1], extend: .985 }, { toward: [.85, -.25, .3], extend: .92, blade: [.45, .8, .3] }); // (his sword swung out wide of him for balance)
  const GIVE = .2; // m his mark goes back (the rest of the room is in the stance)
  // at close quarters his sword is carried low and wide of him on the far side, its point out to his right: clear of the
  // man he closes with, of the ground and of himself; the arm under it folds and opens with what the other arm does
  const wide = (extend = .9, toward = [.45, -1, .1], blade = [.85, -.15, .5]) => ({ toward, extend, blade }), UP_R = wide();
  // the shove: the palm drawn back to his ribs, the elbow folded behind it (120 degrees); then a lunge onto the left
  // foot with the arm driven out straight, the sword arm thrown back the other way
  const PUSH_BACK = man(A.addPose(READY_B, { hips: [0, -.04, .07], lean: -.05, twist: .3 }), { toward: [-.3, -.45, .55], extend: .5 }, wide(.78, [.45, -1, -.1])); // (the sword arm drawn in and folded: he coils)
  const LUNGE_B = A.addPose(bodyOf(A.mirrorPose(POSES.lunge)), { headYaw: .2 });
  const BACK = wide(.97, [.5, -.85, -.5], [.8, -.1, -.6]); // (thrown back and out, long, as the other arm drives in: the counter-swing)
  const PUSH = man(LUNGE_B, { toward: [0, -.03, 1], extend: 1 }, BACK);
  const PUSH_REACH = aheadOf(OT, PUSH, OT.handL);
  // the thrust is measured so its point would be 4 cm inside the sergeant's chest if he stood: he has to give ground
  const OT_AT = { x: SW_AT.x + REACH_S + .09, z: -40.05, yaw: PI / 2 }, X_PUSH = SW_AT.x + .2 + PUSH_REACH;
  // the grab: the hand out again at full stretch to the recruit's forearm, then he steps in on it
  const STEP_IN = .04, LUNGE = .34; // m: what he steps in on the forearm he holds; what of the shove's advance is the lunge itself (in the strike), the rest is the step before it
  const otX = t => OT_AT.x + GIVE * smooth(T_JAB - 3 * F, T_JAB + 4 * F, t) - (GIVE + OT_AT.x - X_PUSH - LUNGE) * smooth(T_PUSH - 17 * F, T_PUSH - 8 * F, t) - LUNGE * smooth(T_PUSH - 4 * F, T_PUSH, t) - STEP_IN * smooth(T_GRAB + 4 * F, T_GRAB + 13 * F, t);
  const otMark = t => ({ ...OT_AT, x: otX(t) });
  // where the recruit's forearm will be when it is caught, in the sergeant's own frame (shares of his height: right, up, forward)
  const forearmOf = () => { SW.updateMatrixWorld(true); return SW.foreR.getWorldPosition(v(0, 0, 0)).lerp(SW.handR.getWorldPosition(v(0, 0, 0)), .55).add(v(0, .12, .05)); };   // (his fist lies on the forearm: 5 cm higher than it was, the fist was 12 cm into it)
  const CATCH = (() => { const t = T_GRAB + 1 * F; standAt(SW, { ...swMark(t), y: GY }, bout(t)); const p = forearmOf(), m = otMark(t); return [-(p.z - m.z) / HO, (p.y - GY) / HO, (m.x - p.x) / HO]; })();
  const GRAB_WIND = man(A.addPose(READY_B, { hips: [0, .02, .04], lean: .08, twist: .1 }), { toward: [-.25, -.4, .8], extend: .58 }, UP_R);
  // (he takes the forearm at full stretch: the stance that leaves his shoulder an arm's length from it is searched for)
  const grabAt = off => { const b = A.addPose(READY_B, { hips: [0, off, .05], lean: .2, twist: -.3, headPitch: -.04 }), q = A.carryArm(OT, b, UP_R), r = A.reach(OT, q, { side: 'L', blade: null, at: CATCH }); return { b, r }; };
  let GRAB_B = null; { let best = 1e9; for (let off = -.16; off <= .2001; off += .02) { const g = grabAt(off), e = Math.abs(g.r.bend - 9) + 400 * g.r.short; if (e < best) { best = e; GRAB_B = g.b; } } }
  const GRAB = man(GRAB_B, { at: CATCH }, wide(.84));
  const HOLD_IN = man(A.addPose(GRAB_B, { hips: [0, .03, .02], lean: .04 }), { at: CATCH }, UP_R);
  const BEAR_DOWN = man(A.addPose(GRAB_B, { hips: [0, .05, .1], lean: .16, headPitch: -.12 }), { at: [CATCH[0], CATCH[1] - .2, CATCH[2]] }, wide(.8, [.5, -1, .3], [.85, -.1, .5]));
  const sergeant = A.act(OT, { base: standO, beats: [
    // a gesture, not a punch: the hand comes up over 6 frames, the arm goes out in 5, and the forearm curls back over 9
    { name: 'the beckon', at: T_BECK, wind: BECK_WIND, hit: BECK, anticipation: 6, top: 0, strike: 5, hold: 4, settle: 9, over: .03, reach: 'L', then: CURL },
    { name: 'pump', at: T_BECK + 20 * F, wind: CURL, hit: A.addPose(SET, { lean: .04 }), anticipation: 3, top: 0, strike: 5, hold: 3, settle: 5, over: .05, then: setO },
    { name: 'gives ground', at: T_JAB, wind: A.addPose(SET, { lean: .06, hips: [0, .02, .03] }), hit: GIVEN, anticipation: 3, top: 0, strike: 3, hold: 7, settle: 9, over: .05, show: false, reach: 'L', then: setO },
    { name: 'the shove', at: T_PUSH, wind: PUSH_BACK, hit: PUSH, anticipation: 6, top: 1, strike: 3, hold: 6, settle: 5, over: .02, sink: .02, reach: 'L', then: GRAB_WIND },
    { name: 'the grab', at: T_GRAB, wind: GRAB_WIND, hit: GRAB, anticipation: 2, top: 0, strike: 4, hold: 4, settle: 8, over: 0, sink: 0, reach: 'L',
      then: t => A.addPose(A.blendPose(HOLD_IN, BEAR_DOWN, forced(t), OT), { lean: .03 * Math.sin(t * 6.3 + 1), headPitch: .06 * Math.sin(t * 5.3), hips: [0, .012 * Math.sin(t * 6.3 + 1), 0], armR: [.08 * Math.sin(t * 4.7), 0], elbowR: .12 * Math.sin(t * 3.9) }) }, // (he bears down on the arm he holds: the fist stays on it, the body does not stop)
  ], life: t => ({ headYaw: .08 * Math.sin(t * 2.1 + 1), spine: -.02 * Math.sin(t * 2.9) }) });
  // the fist on the forearm: held there by IK from the arrival on
  const gripOn = t => smooth(T_GRAB - 1 * F, T_GRAB + 1 * F, t);

  // ---- Before: the same two arms as round 03 wrote them (a fist near the shoulder, the blade aimed by the wrist)
  const SW_B = { ...SW_AT, x: 15.2 }, OT_B = { ...OT_AT, x: 18.75 };
  const OLD_SKY = { ...SKY_BODY, ...A.reach(SW, SKY_BODY, { toward: [.1, 1, .08], extend: .86, blade: [.1, 1, .08], via: 'front' }) };                 // elbow 62
  const OLD_BODY = bodyOf(fwd(PO2.lunge)), OLD_JAB = { ...OLD_BODY, ...A.reach(OT, OLD_BODY, { toward: [0, .02, 1], extend: .75, blade: [0, .02, 1] }), ...A.reach(OT, OLD_BODY, { side: 'L', toward: [-.5, -.55, -1], extend: .8, blade: null }) }; // elbow 83, the blade 45 degrees off the forearm
  const swBefore = A.act(SW, { base: A.idle(57, { base: LOW_S, kinds: ['glance', 'shiftFoot'], period: 1.7 }), beats: [
    { name: 'BEFORE: the sword at the sky on a bent arm', at: AB + .75, wind: fwd(PS.cheerWind), hit: OLD_SKY, anticipation: 5, top: 0, strike: 5, hold: Infinity, over: .04 }] });
  const otBefore = A.act(OT, { base: A.idle(63, { base: A.carryArm(OT, fwd(PO2.ready), 'guard'), kinds: ['glance', 'shiftFoot'], period: 1.5 }), beats: [
    { name: 'BEFORE: the thrust on a bent arm', at: AB + 1.2, wind: fwd(PO2.thrustWind), hit: OLD_JAB, anticipation: 7, top: 2, strike: 3, hold: Infinity, over: .02, sink: 0, thrust: true }] });

  function arms(t) {
    if (t < AR) { play(SW, SW_B, swBefore(t), t); play(OT, OT_B, otBefore(t), t); return; }
    const sm = swMark(t), back = SW_AT.x - sm.x;
    play(SW, sm, recruit(t), t, { skid: back > .01 && back < SHOVE - .01 });
    const om = otMark(t), k = gripOn(t), p = sergeant(t), sliding = (t > T_JAB - 3 * F && t < T_JAB + 4 * F) || (t > T_PUSH - 17 * F && t < T_PUSH - 8 * F) || (t > T_PUSH - 4 * F && t < T_PUSH) || (t > T_GRAB + 4 * F && t < T_GRAB + 13 * F);
    let q = p; if (k > .01) { const c = forearmOf(); q = { ...p, reachL: [c.x, c.y, c.z, k] }; }
    play(OT, om, q, t, { skid: sliding });
  }
  // a kick of dust under the sergeant's lunge and under the recruit's heels as he is driven back
  events.push({ t: T_PUSH - 2 * F, kind: 'skid', at: [X_PUSH - .2, GY, -40.05], dir: [-1, 0], strength: .5, n: 4, low: .3, size: .45, away: [0, 1] }, { t: T_PUSH + 3 * F, kind: 'skid', at: [SW_AT.x - .1, GY, -40], dir: [-1, 0], strength: .5, n: 5, low: .3, size: .45, away: [0, 1] }); // (small, low, none thrown at the lens: the first try hid their legs behind pale squares)

  // ---------------------------------------------------------------- the cameras: low, and never still on a hold
  const heavyAt = t => { const tb = slamStop(t); if (tb < T_TK) return heavyRoute(t); const p = heavyLeap.place(tb); return { x: p.x, z: p.z, y: p.y }; };
  const fallAt = t => { const p = fallIn.place(t); return v(p.x, p.y, p.z); };
  const IMPACTS = [{ t: T_BLOW, weight: 3, at: [31.7, GY + 1.5, -40], dir: [.8, -.6, 0] }, { t: T_THRUST, weight: 2, res: 'block', at: [31.4, GY + 1.2, -40], dir: [1, 0, 0] }];
  const HERO_PAN = 1.25; // m the fall-in's lens looks to the sword's side of him through the hero pose
  // Act VI's lenses: the figures are put in the pose each shot is about, and frameFor finds the lens
  const at6 = (t, f) => { if (t < AR) { standAt(SW, { ...SW_B, y: GY }, swBefore(t)); standAt(OT, { ...OT_B, y: GY }, otBefore(t)); } else { standAt(SW, { ...swMark(t), y: GY }, recruit(t)); standAt(OT, { ...otMark(t), y: GY }, sergeant(t)); } return f(); };
  const TWO = { facing: PI, side: 'front' }; // the pair from the yard's open side (the wall behind them)
  const C6 = {
    before: at6(AB + 1.5, () => frameFor([SW, OT], { ...TWO, size: .5, height: .95, fov: 34, weapon: 1, margin: .075 })),
    // low, from the yard's open side, 9 degrees of Dutch tilt: the recruit in the left of the picture, arm and blade one line
    // up the frame with the whole blade inside, the sergeant he salutes at the right (a lens in front of him would have
    // the sergeant's back in it)
    sky: C_SKY,
    // the sergeant from chest height, on his open side, right of the middle: the arm that beckons goes out across the picture
    beck: at6(T_BECK + 1 * F, () => frameFor(OT, { size: 1.0, side: -84, height: 'chest', fov: 38, x: .5, also: [[SW_AT.x - .28, GY + 1.2, -40], [SW_AT.x, GY + 1.98, -40]] })), // (the recruit he calls on is inside the picture, whole from the thigh up)
    jab: at6(T_JAB + 2 * F, () => frameFor([SW, OT], { ...TWO, size: .62, height: .95, fov: 36, margin: .03 })),
    // three-quarter back of the recruit, low: his two arms up against the sky, the sergeant beyond him
    lift: at6(T_LIFT + 2 * F, () => frameFor(SW, { size: .75, side: 'backRight', height: 'knee', fov: 48, weapon: 1, tilt: -6, margin: .075 })),
    push: at6(T_PUSH + 2 * F, () => frameFor([SW, OT], { ...TWO, size: .66, height: .95, fov: 36, margin: .04, also: [[otX(CUT6.push) + .3, GY + .1, -40], [otX(CUT6.push) + .3, GY + 1.9, -40], [SW_AT.x + .1, GY + 2.8, -40]] })), // (where the sergeant stands when the shot begins is inside it too, and the point of the recruit's sword in his high guard: fitted for the shove alone, the frame cut his helmet)
  };
  const cams = {
    lineBefore: (t, k) => ({ pos: v(-2.0 + 1.3 * k, GY + .42, 6.2), look: v(-1.2 + 1.3 * k, GY + 1.2, 0), fov: 34 }),
    line: (t, k) => ({ pos: v(-2.6 + 2.6 * k, GY + .34, 6.3), look: v(-1.8 + 2.6 * k, GY + 1.2, 0), fov: 34 }),
    line2: (t, k) => ({ pos: v(3.0 - 3.0 * k, GY + .4, 5.0), look: v(2.1 - 3.0 * k, GY + 1.3, 0), fov: 35 }),
    // at his knees, arcing round him and pushing in through the raise and the hold
    // (the body is framed, not the weapon: the sword is whole in the picture as it arrives and its point may leave
    // the top in the hold; the arc is small, so the men stay in the lower left)
    // While he is hunched toward the lens it stands off (2.8 m) and looks at his chest where it then is; it comes in to
    // 1.85 m as the sword goes up, and gives ground again when he leans down to his men.
    command: (t, k) => { const a = .09 * k - .03, px = CAM_C[0] - ROCK[0], pz = CAM_C[2] - ROCK[1], c = Math.cos(a), s = Math.sin(a), lev = smooth(T_POINT - .17, T_POINT + .3, t), dn = smooth(T_DOWN - .25, T_DOWN + .1, t);
      // (round 06: the lens is ON the frame found for the cocked sword from the first frame of the shot and does not tilt for it; it creeps in
      //  4% through the swing, a small arc; it pans to the blade's side only once the levelled blade is on its way, behind the fist and not ahead of it)
      const r = 1.03 - .04 * smooth(AT.command, T_HANDS + .1, t) - .01 * lev + .08 * dn, pan = .38 + .25 * lev + .2 * dn;
      return { pos: v(ROCK[0] + (px * c + pz * s) * r, CAM_C[1] + .04 * k, ROCK[1] + (-px * s + pz * c) * r), look: LOOK_C.clone().lerp(v(ROCK[0] - .908 * pan, GY + 2.15 - .1 * lev, ROCK[1] - .418 * pan), lev), fov: C_HOLD.fov, roll: ORDER_ROLL }; },
    // the men from the front, a forearm above their own ground, drifting along their row: 8 to 10 m off, so a fist at
    // full stretch is inside the frame, sky behind every one
    command2: (t, k) => ({ pos: v(20.2 + ROW[0] + .55 * k, BANK_Y + .35, -3.6 + ROW[1] + .5 * k), look: v(27.6 + ROW[0], BANK_Y + 1.45, -11.2 + ROW[1]), fov: 40, roll: .04 }),
    // he runs at the lens and it gives ground at half his speed: 59% of the frame to over 90% in a second
    run: t => { const h = heavyAt(t), d = lerp(8.0, 4.5, clamp((t - AT.run) / (AT.run2 - AT.run))); return { pos: v(h.x + d, GY + .28, RZ + 1.0), look: v(h.x + .9, GY + 1.5, RZ - .2), fov: 30, roll: .2 }; },
    // from the side, travelling with the leap and pushing in on the blow; after it the lens goes on creeping round
    run2: impactCam((t, k) => { const h = heavyAt(t), x = lerp(h.x, X_LAND + 1.0, smooth(T_SLAM - .1, T_SLAM + .3, t)), after = smooth(T_HIT, AT.fallBefore, t);
      return { pos: v(x + 2.2 + 1.3 * after, GY + .4 + .25 * after, 26.2 - 1.6 * smooth(T_TK, T_HIT, t) - .6 * after), look: v(x + .7, GY + 1.3 + (h.y !== undefined ? .95 * (h.y - GY) : 0), RZ), fov: 45, roll: -.08 }; },
      [{ t: T_HIT, weight: 3, at: [X_LAND + 1.4, GY + .3, RZ], dir: [0, -1, 0] }]),
    fallBefore: t => ({ pos: v(3.1, GY + .4, -36.9), look: v(.5, GY + 1.3 + 1.2 * (1 - smooth(AT.fallBefore, AT.fallBefore + .75, t)), -40.4), fov: 42 }),
    // close on the falling body, tilting down with it; the lens rushes back as he lands (72% of the frame to 45%),
    // pushes in through the rise and the whip, and arcs out round the pose while it is held
    // (round 03: the lens drops IN with him as he lands, to 2.1 m: the crouch is half the frame's height, as the
    // reference's is, 54-56%; round 02 pulled back to 4.5 m and the squash was a quarter of the frame)
    fall: impactCam((t, k) => { const p = fallAt(Math.min(t, fallIn.end)), landed = smooth(T_LAND - .1, T_LAND + .1, t), skid = smooth(T_LAND + 3 * F, T_LAND + 9 * F, t), up = smooth(fallIn.up - 2 * F, fallIn.up + 5 * F, t), out = smooth(T_WHIP + 2 * F, AT.blowBefore, t), a = .5 * out;
      const px = CAM_F[0] - FALL_TO[0] - .8, pz = CAM_F[2] - FALL_TO[1], r = (1.2 - .74 * landed + .1 * skid + .3 * up + .5 * out), c = Math.cos(a), s = Math.sin(a); // (a fifth further off in the air: the whole X, the high fist too, inside the frame)
      // (round 04: as he whips the sword out on a straight arm the lens pans to the sword's side, so fist and blade are inside the picture; before, the folded arm kept them by his head)
      const pos = v(FALL_TO[0] + .8 + (px * c + pz * s) * r, CAM_F[1] + .25 * out, FALL_TO[1] + (-px * s + pz * c) * r), look = v(lerp(p.x, 1.0, .3 * landed), p.y + 1.22 - .69 * landed + .72 * up, lerp(p.z, -40.4, .5 * landed));
      const hero = smooth(fallIn.end - 4 * F, fallIn.end + 3 * F, t), dx = look.x - pos.x, dz = look.z - pos.z, dl = Math.hypot(dx, dz) || 1;
      look.x += HERO_PAN * hero * dz / dl; look.z -= HERO_PAN * hero * dx / dl; look.y += .12 * hero;
      return { pos, look, fov: lerp(31, 37, landed), roll: .09 * (1 - smooth(T_LAND, T_LAND + .5, t)) }; },
      [{ t: T_LAND, weight: 2, at: [FALL_TO[0], GY, FALL_TO[1]], dir: [0, -1, 0] }]),
    blowBefore: () => ({ pos: v(30.6, GY + .8, -34.4), look: v(31, GY + 1.45, -40), fov: 36 }),
    // Act VI (round 05): six lenses found by frameFor for the pose each shot is about, every one moving (a creep in, a small
    // arc); the two-shots stand on the yard's open side, square to the pair, so every arm's line lies across the picture
    // (each move is counted from the moment its lens was found for, so the lens is exactly that one when the pose stands: counted from
    //  the cut, the lift's orbit had carried the lens 10 degrees round and 3% in by the time the sword was up, and the frame cut its point)
    armsBefore: pushIn(() => C6.before, { from: AB + 1.5, rate: .03, arc: -1.5 }),
    armsSky: pushIn(() => C6.sky, { from: T_SKY + 4 * F, rate: .05, arc: 5 }),
    armsBeck: pushIn(() => C6.beck, { from: T_BECK + 1 * F, rate: .07, arc: -4 }),
    armsJab: truck(pushIn(() => C6.jab, { from: T_JAB + 2 * F, rate: .03 }), { from: T_JAB + 2 * F, across: -.16 }), // (travelling a little with the lunge)
    armsLift: pushIn(() => C6.lift, { from: T_LIFT + 2 * F, rate: .04, arc: -13 }),                             // (an orbit of 19 degrees through the raise)
    armsPush: pushIn(() => C6.push, { from: T_PUSH + 2 * F, rate: .05, arc: 2 }),
    // one shot, from her side of the pair: side-on through the thrust, round behind her weapon-side hip and low for
    // the raise, side-on again and in on the strike and the press
    blow: impactCam(t => { const p = BLOW_CAM(t);
      return { pos: v(p[0], p[1], p[2]), look: v(30.2 - .5 * smooth(RAISE0, T_BLOW - 7 * F, t) + 1.0 * smooth(T_BLOW - 5 * F, T_BLOW + 2 * F, t), GY + 1.4 + .35 * smooth(RAISE0, T_BLOW - 7 * F, t) - .65 * smooth(T_BLOW - 4 * F, T_BLOW + 3 * F, t), -40), fov: 36, roll: .05 * Math.sin((blowAngle(t) - 1.8) * 2.2) }; }, IMPACTS),
  };
  // the hero pose turned for the lens where it is in the middle of the hold (round 04: the whole straight arm, not the wrist alone)
  { const tt = T_WHIP + 6 * F, c = cams.fall(tt, (tt - AT.fall) / (AT.blowBefore - AT.fall));
    // (the straight arm and its blade are 1.9 m of line: 28 degrees above level, out to his side, so the fist and most of the blade stay inside the picture; the lens pans to that side for it, below)
    const OUT = { ...PR.heroPose, ...A.reach(rook, PR.heroPose, { toward: [.9, .48, -.1], extend: 1, blade: 'arm', flat: [0, 0, 1], via: 'side' }) };
    HERO = A.showToLens(rook, OUT, { mark: { x: FALL_TO[0], z: FALL_TO[1], yaw: YAW_END, y: GY }, eye: c.pos.toArray(), arm: true }); faller = makeFaller(); }
  const shots = [
    { at: AT.lineBefore, scene: 'line', name: 'Before: the rig by itself', cam: cams.lineBefore, look: 'goldenHour', subject: LINE },
    // side: 'face' puts the key on the side the faces are turned to. It moves the scene's sun, so it is asked for shot by
    // shot, where no sunlit wall or ground shows the change: not on the fall-in (its wall falls from 0.44 to 0.14)
    { at: AT.line, scene: 'line', name: 'I: the line-up, a dolly at ground level', cam: cams.line, look: 'goldenHour', subject: LINE, side: 'face' },
    { at: AT.line2, scene: 'line', name: 'I: closer, the other way', cam: cams.line2, look: 'goldenHour', subject: [rook, oda, kes] },
    { at: AT.command, scene: 'command', name: 'II: the order, from his knees', cam: cams.command, look: 'pinkDusk', subject: rook, size: 'medium' },
    { at: AT.command2, scene: 'command', name: 'II: four men, four answers', cam: cams.command2, look: 'pinkDusk', subject: guards, size: 'wide' },
    { at: AT.run, scene: 'run', name: 'III: at the lens', cam: cams.run, look: 'pinkDusk', subject: brakk, side: 'face' },
    { at: AT.run2, scene: 'run', name: 'III: sprint, leap, slam', cam: cams.run2, look: 'pinkDusk', subject: brakk },
    { at: AT.fallBefore, scene: 'fall', name: 'Before: an even fall, an upright body', cam: cams.fallBefore, look: 'goldenHour', subject: rook },
    { at: AT.fall, scene: 'fall', name: 'IV: the fall-in', cam: cams.fall, look: 'goldenHour', subject: rook },
    { at: AT.blowBefore, scene: 'blow', name: 'Before: an even blow, an upright body', cam: cams.blowBefore, look: 'overcastBattle', subject: [kes, oda] },
    { at: AT.blow, scene: 'blow', name: 'V: thrust, raise, strike, press, away: one shot', cam: cams.blow, look: 'overcastBattle', subject: [kes, oda] },
    { at: AT.armsBefore, scene: 'arms', name: 'Before: the two arms the user pointed at, as they were', cam: cams.armsBefore, look: 'goldenHour', subject: [guards[1], guards[0]] },
    { at: CUT6.sky, scene: 'arms', name: 'VI: the salute, the sword at the sky', cam: cams.armsSky, look: 'goldenHour', subject: guards[1] },
    { at: CUT6.beck, scene: 'arms', name: 'VI: the answer, a beckon', cam: cams.armsBeck, look: 'goldenHour', subject: guards[0] },
    { at: CUT6.jab, scene: 'arms', name: 'VI: the thrust', cam: cams.armsJab, look: 'goldenHour', subject: [guards[1], guards[0]] },
    { at: CUT6.lift, scene: 'arms', name: 'VI: the two-handed lift', cam: cams.armsLift, look: 'goldenHour', subject: guards[1] },
    { at: CUT6.push, scene: 'arms', name: 'VI: the shove and the grab', cam: cams.armsPush, look: 'goldenHour', subject: [guards[1], guards[0]] },
  ];

  // ---------------------------------------------------------------- Act VII: the basics of round 07, each on its own (bodyActingBasics.js)
  // (the recruit of Act VI is its figure; the heavy swings the mace he is to get out of the way of; three guards are the men a blade reaches)
  const basics = createBasics({ hero: guards[1], heavy: brakk, men: [guards[3], guards[0], guards[2]] }, { GY, pose, at: AT.basics });
  shots.push(...basics.shots); Object.assign(cams, basics.cams); events.push(...basics.events);

  // ---------------------------------------------------------------- what the acting check is told
  const named = (perf, who, name, tip = who.props.tip) => perf.actions(who, tip, name).map((a, i) => ({ ...a, show: perf.beats[i].show, reach: perf.beats[i].reach, thrust: perf.beats[i].thrust, across: perf.beats[i].across, ...(perf.beats[i].cock ? { cock: perf.beats[i].cock.frames } : {}), ...(perf.beats[i].cock || perf.beats[i].trail > 0 ? { lag: true } : {}) }));
  const actions = [
    // (round 06: the swing is asked for with its whole blade and his men inside the picture; the cocked sword is a COCK, declared by the beat, and the
    //  check reads its turn (loose-blade, off-plane); the levelled blade is a point: arm and blade one line on the frame the fist stops (bent-wrist))
    ...named(captain, rook, 'the order').map(a => ({ ...a, ...(a.name === 'the sword swung up' ? { size: .7, inside: 1, with: guards } : a.name === 'into both hands' ? { size: .7, inside: 1 } : a.name === 'the sword levelled' ? { size: .7, inside: 1 } : {}) })),
    // (the pumps after are an idle, not a blow. The first answers are in the captain's shot, where the men are background: not shown;
    //  the second are the subject of the men's own shot, and the lens is asked to see them)
    ...soldiers.flatMap((s, i) => named(s, guards[i], `${guards[i].name}'s answer`).map(a => ({ ...a, idle: a.name === 'pump', show: a.at < AT.command2 - 1e-6 || a.name === 'second shout' ? false : undefined }))), // (the second shout: his blade wobbles between 0.82 and 0.9 seen as he shouts; said here, and printed by the check)
    ...named(heavy, brakk, 'the slam').slice(2).map(a => ({ ...a, size: 'leap', reach: 'R' })), /* (round 05: the slam is declared a reach: its mace lies across the arm, so the check would not ask of itself whether the arm that drives it down is long) */ ...named(faller, rook, 'the whip').map(a => ({ ...a, size: 'hero', hero: true })), ...named(striker, kes, 'the blow').map(a => ({ ...a, size: 'blow' })),
    // the arms act: each a reach whose elbow the check reads (the other man's are his left arm's: reach: 'L')
    // (round 05: the order, the levelled blade, the salute and the lift declare that the whole blade is inside the picture, the order and the
    //  salute that the men they are given to are whole in it too: the user's first note, held by the check from here on)
    // (the salute is asked for at 0.6 of the frame with its whole blade inside; the shove's and the grab's "weapon" is the empty hand)
    ...named(salute, SW, 'arms').map(a => ({ ...a, size: .55, inside: 1, with: [OT] })), /* (a figure with its sword at the sky, whole in the picture: figure, arm and blade are 3.6 m of line, so he is half the picture's height) */ ...named(bout, SW, 'arms').filter(a => a.name !== 'shoved').map(a => ({ ...a, idle: a.name === 'pump', size: a.name === 'the thrust' ? 'blow' : a.name === 'the two-handed lift' ? .6 : undefined, ...(a.name === 'the two-handed lift' ? { inside: 1 } : {}) })),
    ...named(sergeant, OT, 'arms', OT.handL).map(a => ({ ...a, idle: a.name === 'pump' })),
  ];
  actions.push(...basics.actions);
  const landings = [{ who: brakk, at: T_SLAM, name: 'the slam', spread: false, blow: true }, { who: rook, at: T_LAND, name: 'the fall-in' }];
  const before = [[AT.lineBefore, AT.line], [AT.fallBefore, AT.fall], [AT.blowBefore, AT.blow], [AT.armsBefore, AT.arms], [basics.times.CUT.thrown, basics.times.CUT.fold]]; // (the last: a body thrown by a blade, Act VII's "before")
  // the faults shown on purpose, declared so the check can be asked to find them (check-film-acting.mjs --before)
  // (round 05: with the user's two examples as they were: the check must name both as bent-reach)
  const beforeActions = [{ who: kes, tip: kes.props.tip, at: AT.blowBefore + 1.3, name: 'the even blow' },
    ...named(swBefore, SW, 'before').map(a => ({ ...a, show: false })), ...named(otBefore, OT, 'before').map(a => ({ ...a, show: false }))];
  const beforeLandings = [{ who: rook, at: AT.fallBefore + .75, name: 'the even fall' }];
  return {
    direct: { line, command, run, fall, blow, arms, basics: basics.direct }, cams, shots, events, actions, landings, before, beforeActions, beforeLandings, cuts: shots.map(s => s.at),
    groups: [LINE, guards, [brakk, ...guards.slice(0, 3)]],
    times: { T_RAISE, T_COCKED, T_HANDS, T_POINT, T_DOWN, T_TK, T_SLAM, T_HIT, T_LAND, slideEnd: fallIn.up, riseEnd: fallIn.end, T_WHIP, T_THRUST, T_BLOW, ANSWER, ANSWER2, T_ARMS: AR, T_OLD_SKY: AB + .75, T_OLD_JAB: AB + 1.2, T_SKY, T_BECKON: T_BECK, T_JAB, T_LIFT, T_PUSH, T_GRAB, CUT6, BASICS: basics.times },
    marks: { LINE, LMARK, ROOK_C, SOLDIER_C, RAIDER, KES, ODA, FALL_TO, RZ, X_TK, X_LAND, CAM_C, ROCK, SW_AT, OT_AT, X_PUSH },
    // (round 04 stood a staff in the yard for the arms act; round 05's act needs nothing but the two men; round 08: Act VII's two canes, each a
    //  stump and lengths that fall when they are cut: [{ kind: 'stump' | 'cane', group, size }]. The caller gives each group a mesh of that size,
    //  shows them only in the scene 'basics', adds `set` to its scene (what has left a hand lies in it) and calls basics.away() in every other scene)
    props: basics.props, set: basics.set, basics,
    parts: { captain, soldiers, heavy, heavyLeap, heavyRoute, fallIn, faller, striker, bearer, raider, slamStop, blowStop, IDLES, salute, bout, recruit, sergeant, swBefore, otBefore, orderLens: C_HOLD, armsLenses: C6 },
  };
}
