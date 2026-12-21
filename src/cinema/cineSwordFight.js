// Sword fights for Blockyland films (film/guides/SWORD_FIGHT.md): blows that are right when the film is paused.
// Everything here is built on the body-acting tools of cineActing.js (reach, thrustArm, cockArm, carryArm, posesFor,
// blendPose, resolve): no pose in this file types an elbow or a wrist. A film gets, by one call each:
//   swordKit(fig, { hand })            a fighter's guards, wind-ups, blows and reactions, solved for that body
//   phrase(fig, keys)                  a move written as key poses at frame numbers (30 fps), each with its easing
//   keepBlade(fig, perf, spans)        through a strike the blade turns in one plane from the wind-up's line to the hit's
//   footwork(fig, perf, mark, span)    feet that stay where they are planted and step, one at a time, as the body moves
//   bindPoses(a, b, { point })         two blades held on one point
//   fitStrike(fig, strike)             a blow of the older tables (brokenBattle.js SWINGS) with its arm solved again:
//                                      straight at the contact, the blade on the forearm's line
//   knockdown(fig, o)                  a struck body thrown on a low arc that lands, slides and stays down (or gets up)
//   createSweep(scene), createRing(scene)   the smear of a blade's own path, the ring of a slam
//   auditBlows({ ... })                what can be measured of a blow, against the references' numbers
//   (round 03, 2026-11-27: the end of this file)   kit.cuts / kit.cut, standCut, parryPose, whatBlowDoes, goDown, throwDown, measureCut, auditSwords:
//                                      a CUT is not a point, and what a blow does to the man it reaches
// The numbers are the references', read at 30 fps (outputs/skill-tests/sword-fight/round-01/REFERENCE.md):
// wind-up 3-9 frames, strike 3, hold 8-18; the arm straight and the blade on its line at the contact; the body a frame
// ahead of the blade; a cut that goes through; the struck body answering on the contact frame.
import * as T from 'three';
import * as A from './cineActing.js';

export const FPS = 30;
const PI = Math.PI, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** The yaw of a figure that faces along (dx, dz). */
export const facing = (dx, dz) => Math.atan2(-dx, -dz);
const heightOf = fig => (fig.height ?? 2) * (fig.baseScale ?? 1);
const O = { x: 0, z: 0, yaw: 0, y: 0 };
const show = (fig, pose, mark = O) => { const r = A.resolve(fig, mark, pose); fig.poseFn(fig, { ...r, ...r.q, keepIn: true }); fig.updateMatrixWorld(true); return r; };
const handOf = fig => (fig.props?.weapon?.parent === fig.handL ? 'L' : 'R');
/**
 * The way what a hand holds points, in the world, as the pose's own wrist has it (the prop's own +Y; the grip's when the
 * hand is empty). ironFigure's last guard (keepHeldClear) may have turned the prop in the grip on an earlier frame, and a
 * pose drawn with keepIn leaves that turn standing: the prop's rest rotation is read, not the turned one. drawn: true
 * reads the prop as it is drawn (after the guard).
 */
export function heldDir(fig, side, out = new T.Vector3(), { drawn = false } = {}) {
  const hand = fig['hand' + side], prop = hand.children.find(c => c.visible !== false && (c.isMesh || c.children.length));
  const q = hand.getWorldQuaternion(new T.Quaternion()); if (prop) q.multiply(drawn ? prop.quaternion : prop.userData.restQ ?? prop.quaternion);
  return out.set(0, 1, 0).applyQuaternion(q).normalize();
}
/** Has the rig's last guard turned what this hand holds away from its wrist's own line, on the frame just drawn? Degrees (0: no). */
export function guardTurn(fig, side) { const prop = fig['hand' + side].children.find(c => c.visible !== false && (c.isMesh || c.children.length)); return prop?.userData.restQ ? prop.quaternion.angleTo(prop.userData.restQ) * 180 / PI : 0; }

// ------------------------------------------------------------------ the references' frames
/**
 * Frames at 30 fps (REFERENCE.md, "What a builder should take from this"). wind: from the guard to the wind-up; top: the
 * wind-up held (it still travels); strike; through: a cut's blade going on to the far side; hold; settle: back to a guard.
 */
export const BLOW_FRAMES = {
  thrust: { wind: 4, top: 1, strike: 3, through: 0, hold: 9, settle: 7 },    // FR 10:07.2: wind 3, strike 3, hold 8-10
  cut: { wind: 5, top: 1, strike: 3, through: 4, hold: 8, settle: 8 },       // FR 6:49.8: the trunk's turn 3, strike 3, through 4, hold 12
  rise: { wind: 5, top: 1, strike: 3, through: 4, hold: 12, settle: 8 },     // the same cut, rising
  overhead: { wind: 4, top: 5, strike: 3, through: 0, hold: 10, settle: 9 }, // PI shot 19: 4 up, 5 at the top, 3 down, pressed 10
  bash: { wind: 4, top: 1, strike: 3, through: 0, hold: 8, settle: 7 },      // built to the thrust's numbers: neither reference has one
};
// (strike: the frames from the key of the top to the key of the contact. The body leads the weapon hand by half a frame
//  (BLOW_LEAD), so the point is seen to travel for 3 or 4 frames; the fist covers at most half a metre to 0.7 m in one.)
/** What the references measure at a contact, and the user's two limits (an elbow "definitely straight", a blade on the arm's line). */
export const BLOW_LIMITS = {
  elbow: 20,        // degrees of bend at the contact of a blow that reaches (the references: 0-15)
  line: 10,         // degrees between blade and forearm on a stopped, straight arm (the references: 0-5; the user's rule: 10)
  cutLine: 15,      // ... for a cut pressed on a guard (PI shot 19, frames 1196-1203)
  strike: [2, 4],   // frames of the strike (every reference blow: 3)
  wind: 3,          // frames of wind-up before the strike, at least
  back: .08,        // m the striking fist is drawn back, against the way it will strike, in the 20 frames before the strike (the references: 0.3-0.8)
  answer: 2,        // frames after the contact by which the struck body has moved
  answerBy: .06,    // ... by this much (m), a blow taken on a guard (a bind, a shield): the head against the hips or a hand against the chest
  answerHit: .2,    // ... a blow that lands on the body: the trunk bent back (the head 0.2 m against the hips) or an arm thrown (the references: 0.3 and 0.8 m on the contact frame)
  jump: 1.2,        // m a fist may travel in one frame (Theater mode has no motion blur; a cut's fist swings round the shoulder on an arc of 2 m in 3 frames: over 1.2 m in one frame the arm is in two places)
  still: 8,         // frames a fighter may be still between blows (fist, head and hips all under 0.4 cm a frame)
  offPlane: 20,     // degrees a blade may leave the plane of its swing through a strike
  touch: .05,       // m a blow that is meant to land may stop short of what it is for, on its contact frame and through its declared hold (round 01: 15-83 cm of air, and the check said clean)
  through: .05,     // m a blade may be past the outer face of a board it is stopped by (round 01: 45-74 cm for a whole press)
  early: .05,       // m the struck man's trunk may bend away, or his chest go back beyond the pace it had, in the two frames before the contact (round 01: 14-19 cm a frame early)
};

// ------------------------------------------------------------------ a move written as key poses
const EASES = {
  even: k => k,                                          // a turn of the hand, a top that travels: the same every frame
  in: k => k ** 1.2,                                     // a strike: accelerating, gently (1.2: over 3 frames the fist covers 27, 35 and 38% of its way; at 1.7 the last frame was 60% of it: a jump of a metre with no motion blur)
  out: k => 1 - (1 - k) ** 2,                            // an arrival that slows: a recovery, a body pressed further
  smooth,                                                // a change of stance
  slow: k => lerp(smooth(k), 1 - (1 - clamp(k)) ** 3, .15), // an anticipation: eased off and slowing into its top
  snap: k => (k < 1 ? 0 : 1),
};
/**
 * A move as key poses: phrase(fig, [{ f, pose, ease }], { t0, fps, leads, life }) -> t => pose.
 *   f      the frame (30 fps, from t0) on which the body is in `pose` (a pose, or t => pose for one that lives: an idle)
 *   ease   how it gets there from the key before: 'smooth' (default), 'even', 'in' (a strike), 'out', 'slow', 'snap'
 *   leads  cineActing's overlap (BLOW_LEAD by default: the hips 0.6 of a frame ahead of the weapon hand, the chest
 *          0.5, the head a frame and a half behind: REFERENCE.md rule 2; cineActing's own LEAD, 1.5 frames, spreads a
 *          strike of three frames over five); pass {} for none
 *   life   t => a small pose added over everything (breath: a hold is never a freeze)
 * fn.keys: the keys with their times; fn.at(name): the time of the key so named.
 */
export const BLOW_LEAD = { root: .6, torso: .5, arm: .25, fore: .1, wrist: 0, head: -1.5 };
export function phrase(fig, keys, { t0 = 0, fps = FPS, leads = BLOW_LEAD, life = null } = {}) {
  const K = keys.map(k => ({ ...k, t: t0 + k.f / fps })).sort((a, b) => a.t - b.t);
  const poseOf = (k, t) => (typeof k.pose === 'function' ? k.pose(t) : k.pose);
  const raw = t => {
    if (t <= K[0].t) return poseOf(K[0], t);
    for (let i = 1; i < K.length; i++) if (t < K[i].t) { const a = K[i - 1], b = K[i]; return A.blendPose(poseOf(a, t), poseOf(b, t), (EASES[b.ease ?? 'smooth'])((t - a.t) / (b.t - a.t)), fig); }
    return poseOf(K.at(-1), t);
  };
  const led = leads && Object.keys(leads).length ? A.overlap(raw, leads, fps) : raw;
  const fn = life ? t => A.addPose(led(t), life(t)) : led;
  fn.keys = K; fn.at = name => K.find(k => k.name === name)?.t; fn.from = K[0].t; fn.to = K.at(-1).t;
  return fn;
}
/** Breath for a body that has just struck or is waiting to: chest, shoulders and head ride it; `seed` shifts its phase. */
export const breath = (seed = 0, amount = 1, rate = 1.1) => t => { const ph = (t + seed * .37) * 2 * PI * rate, w = Math.sin(ph) * .022 * amount, q = Math.cos(ph) * .022 * amount; return { spine: -w * 1.6, lean: w * .5, shrugR: w * .5, shrugL: w * .5, headPitch: w * 1.2 + q * .6, armR: [w * 1.5, 0], armL: [-q * 1.8, q * .8] }; };

// ------------------------------------------------------------------ the blade in the hand
/**
 * Through a strike the hand turns the shortest way from how the wind-up holds the blade to how the hit holds it, at
 * the strike's own rate: keepBlade(fig, perf, [[t0, t1] | { from, to, ease }, ...], { side, ease }) -> t => pose.
 * Blending the wrist's own three angles swings a blade up to 50 degrees out of the plane of its swing in the middle of
 * a strike and can roll it over (cineActing's act() has `lead` and `swing` for its beats: this is the same for the
 * keys of a phrase). When both ends hold the blade with the same flat (grip()), it stays in one plane with its edge
 * leading. Read in the mark's frame, so the body's place and heading are not part of it. Each span is one strike, one
 * follow-through or one turn of the hand ('even').
 */
export function keepBlade(fig, perf, spans, { side = null, ease = 'in' } = {}) {
  const ends = new Map(), S = spans.map(s => (Array.isArray(s) ? { from: s[0], to: s[1] } : s));
  const bare = p => { const { x, z, yaw, y, ...rest } = p; return { ...rest, ...O }; };
  const handAt = (t, k) => { show(fig, bare(perf(t))); const q = fig['hand' + k].getWorldQuaternion(new T.Quaternion()); return { d: new T.Vector3(0, 1, 0).applyQuaternion(q), x: new T.Vector3(1, 0, 0).applyQuaternion(q) }; };
  return t => {
    const p = perf(t), s = S.find(s => t > s.from && t < s.to); if (!s) return p;
    const k = side ?? handOf(fig);
    let e = ends.get(s); if (!e) { e = [handAt(s.from, k), handAt(s.to, k)]; if (e[0].x.dot(e[1].x) < 0) e[1].x.negate(); ends.set(s, e); } // (a flat blade held the other way round is the same picture: take the nearer)
    const u = EASES[s.ease ?? ease](clamp((t - s.from) / (s.to - s.from)));
    // the blade's line: on the great circle from one end to the other; its flat: carried along, square to the line
    const ax = new T.Vector3().crossVectors(e[0].d, e[1].d), d = e[0].d.clone(); if (ax.lengthSq() > 1e-10) d.applyAxisAngle(ax.normalize(), e[0].d.angleTo(e[1].d) * u);
    const xa = e[0].x.clone().lerp(e[1].x, u); xa.addScaledVector(d, -xa.dot(d)); if (xa.lengthSq() < 1e-8) return p; xa.normalize();
    const want = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xa, d, new T.Vector3().crossVectors(xa, d)));
    show(fig, bare(p));
    const eu = new T.Euler().setFromQuaternion(fig['hand' + k].parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(want), 'XYZ');
    return { ...p, ['wrist' + k]: [eu.x, eu.y, eu.z] };
  };
}
/** The way a forearm points, in the mark's frame [right, up, forward], the figure standing in `pose`. */
function forearmDir(fig, pose, side) { show(fig, { ...pose, twoHand: 0 }); const d = fig['hand' + side].getWorldPosition(new T.Vector3()).sub(fig['fore' + side].getWorldPosition(new T.Vector3())).normalize(); return [d.x, d.y, -d.z]; }
/**
 * How a hand holds its blade, written in the world: grip(fig, pose, { side, blade: 'arm' | [right, up, forward],
 * flat: [right, up, forward] }) -> the pose with that wrist. 'arm': the blade continues the forearm, exactly (a
 * thrust, a point, a blow landed: one line). `flat`: the way the broad face of the blade looks: across the plane of
 * the swing, which for a fight filmed from the side is toward the lens ([1, 0, 0], the default). Every pose of a
 * fighter written with one `flat` holds the sword the same way round, so no blend between two of them rolls it over.
 * (cineActing.holdBlade does the turning; this adds 'arm'.)
 */
export function grip(fig, pose, { side = 'R', blade = 'arm', flat = [1, 0, 0] } = {}) {
  const dir = blade === 'arm' ? forearmDir(fig, pose, side) : blade;
  return A.holdBlade(fig, pose, { side, blade: dir, flat });
}
/** An arm reached and its blade gripped in one call: armed(fig, pose, { toward | at, extend, via, blade, flat, side }). */
export function armed(fig, pose, { blade = 'arm', flat = [1, 0, 0], side = 'R', ...o } = {}) {
  return grip(fig, { ...pose, ...A.reach(fig, pose, { side, blade: null, ...o }) }, { side, blade, flat });
}
/**
 * A board on a hand (minecraftWeapons.js createMinecraftShield: its face looks along the grip's -Y, its top is the
 * grip's -Z) turned to face `normal` with its top toward `up` (mark-frame directions [right, up, forward]):
 * aimBoard(fig, pose, { side = 'L', normal = [0, 0, 1], up = [0, 1, 0] }) -> the pose with that wrist.
 */
export function aimBoard(fig, pose, { side = 'L', normal = [0, 0, 1], up = [0, 1, 0] } = {}) {
  show(fig, { ...pose, twoHand: 0 });
  const n = new T.Vector3(normal[0], normal[1], -normal[2]).normalize(), u = new T.Vector3(up[0], up[1], -up[2]);
  u.addScaledVector(n, -u.dot(n)).normalize();
  const yAx = n.clone().negate(), zAx = u.clone().negate(), xAx = new T.Vector3().crossVectors(yAx, zAx);
  const want = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xAx, yAx, zAx)), hand = fig['hand' + side];
  const e = new T.Euler().setFromQuaternion(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(want), 'XYZ');
  return { ...pose, ['wrist' + side]: [e.x, e.y, e.z] };
}

// ------------------------------------------------------------------ a fighter's kit
/**
 * The poses a sword fighter needs, solved for this body: swordKit(fig, { hand = 'R', shield = false, tall = .62 }) ->
 *   { P, hand, guard, high, low, upright, blows: { thrust, cut, rise, overhead, bash }, takes: { ... }, reach(name) }
 * Every blow is { wind, hit, through?, frames, kind } with the weapon arm written from the shoulder by reach(): folded
 * in the wind-up, straight at the hit with the blade continuing the forearm, long on the far side after a cut.
 * `tall`: the height the blows land at, as a share of the fighter's own height (0.62: a chest).
 * A left-hander (hand: 'L') gets the same poses mirrored. reach(name): how far ahead of the mark the point of that
 * blow's hit lands (m): stand the fighters that far apart, less what the blade should bite.
 */
export function swordKit(fig, { hand = 'R', shield = false, tall = .62, flat = [1, 0, 0], edge = false } = {}) {
  const P = A.posesFor(fig), R = (pose, o) => armed(fig, pose, { flat, ...o }), add = A.addPose;
  // --- guards: folded, the point at the other's face; the free arm (or the board) forward of the body
  const READY = add(P.ready, { lean: .06 });
  const guard = R(READY, { ...A.CARRIES.guard });
  const high = R(add(READY, { twist: -.25, lean: -.04, hips: [0, -.02, .02] }), { toward: [.55, .62, -.15], extend: .58, blade: [.1, .8, -.6] });        // the fist beside the head, the blade back over the shoulder (FR 10:20.4)
  const low = R(add(READY, { lean: .1 }), { toward: [.3, -1, .3], extend: .9, blade: [.1, -.25, .95] });                                                // the forearm level across the hip, the point forward (FR 10:49.6)
  const upright = R(add(READY, { lean: -.02 }), { toward: [.25, -.3, 1], extend: .62, blade: [0, 1, .12] });                                             // the sword stood up in front of the sword shoulder (FR 10:50.6)
  // --- the thrust: cocked with the point already on its line, then one line from the back heel to the point
  const thrustWind = R(add(P.thrustWind, { twist: -.2 }), { toward: [.4, -.8, -.4], extend: .6, blade: [0, .02, 1] });
  const thrustHit = R(add(P.lunge, { hips: [0, -.08, -.06] }), { at: [.03, tall, 9], blade: 'arm' });
  const fistOf = pose => { show(fig, { ...pose, twoHand: 0 }); const h = fig.handR.getWorldPosition(new T.Vector3()), H = heightOf(fig); return [h.x / H, h.y / H, -h.z / H]; };
  const thrustMid = (() => { const a = fistOf(thrustWind), b = fistOf(thrustHit); return R(A.blendPose(thrustWind, thrustHit, .5, fig), { at: a.map((x, i) => (x + b[i]) / 2), blade: [0, .02, 1] }); })();
  // --- the cut: the trunk turned away with the fist behind the sword shoulder; then the arm long through the target; then on to the far side
  const cutWind = R(add(READY, { twist: -.75, lean: -.1, hips: [.02, -.05, .03], headYaw: .5 }), { toward: [.6, .5, -.55], extend: .6, blade: [.25, .75, -.6] });
  const cutHit = R(add(P.lunge, { hips: [0, -.1, -.1], twist: .35, lean: -.04, headYaw: -.2 }), { toward: [-.12, .1, 1], extend: 1, blade: 'arm' });
  const cutThrough = R(add(P.lunge, { hips: [0, -.08, -.04], twist: .8, lean: .12, headYaw: -.5 }), { toward: [-.75, -.5, .55], extend: .985, blade: 'arm' });
  // --- the rising cut: the sword low behind on a long arm, the trunk bowed and turned away; up through the chest; on to a long arm high on the far side
  const riseWind = R(add(READY, { twist: -.8, lean: .22, hips: [.02, -.04, .1], headYaw: .55 }), { toward: [.55, -.58, -.6], extend: .97, blade: 'arm' }); // (round 02: the arm less steep: at [.5, -.8, -.5] the point was in the grass)
  const riseHit = R(add(P.lunge, { hips: [0, -.1, -.08], twist: .3, lean: -.08, headYaw: -.2 }), { toward: [.05, .22, 1], extend: 1, blade: 'arm' });
  const riseThrough = R(add(P.lunge, { hips: [0, -.1, -.14], twist: .7, lean: -.16, headYaw: -.45 }), { toward: [-.5, .75, .5], extend: .99, blade: 'arm' });
  // --- the bash: the board drawn in against the chest, then driven out on a straight arm (the fist behind it)
  const boardOn = pose => (shield ? aimBoard(fig, pose) : pose);
  const braced = shield ? boardOn(P.shieldBrace) : guard;
  const bashWind = boardOn({ ...add(P.shieldBrace, { twist: .35, lean: -.06, hips: [0, -.06, .04] }), ...A.reach(fig, P.shieldBrace, { side: 'L', toward: [-.25, -.3, .6], extend: .5, blade: null }) });
  const bashHit = boardOn(R({ ...add(P.lunge, { hips: [0, -.12, -.12], twist: -.3, lean: -.06 }), ...A.reach(fig, P.lunge, { side: 'L', toward: [.08, -.02, 1], extend: 1, blade: null }) }, { toward: [.45, -.75, -.45], extend: .62, blade: [.05, .1, 1] })); // (the sword arm cocked for what follows)
  // --- taking a blow
  const struck = add(P.recoil, { headPitch: -.1 });                         // bent back, the head thrown back
  const folded = R(add(READY, { lean: .5, spine: .28, headPitch: -.3, hips: [0, -.05, .12], twist: .2 }), { toward: [.35, -1, .2], extend: .8, blade: [.6, -.12, .79] }); // folded over a blow to the body, the sword arm dropped (round 02: the blade level enough to stay out of the ground)
  // ... by what struck (round 02: in round 01 one pose, bent back 32 degrees with the sword arm up, answered a cut, a bash and a thrust alike)
  const both = (pose, r, l) => { const p = R(pose, r); return { ...p, ...A.reach(fig, p, { side: 'L', blade: null, ...l }) }; };
  const voided = both(add(READY, { lean: .16, spine: .12, hips: [0, -.1, .03], headPitch: .2 }), { toward: [.8, .6, .1], extend: .85, blade: [.35, .9, -.2] }, { toward: [-.85, .45, .1], extend: .85 });      // a thrust voided: the hips back, the belly hollowed, both arms up and wide (nothing of his in front of the point; his head stays over his feet, above it)
  const run = both(add(READY, { lean: .2, spine: .05, hips: [0, -.03, .05], headPitch: .3 }), { toward: [.3, -.8, .5], extend: .55, blade: [.75, -.3, .55] }, { toward: [-.12, -.75, .6], extend: .5 });      // a thrust taken: folded 20 degrees over the point, both hands coming in, the feet where they were, the face up at the man who did it
  const bashed = both(add(READY, { lean: -.1, headPitch: .5, hips: [0, -.03, -.02] }), { toward: [.9, .15, .25], extend: .82, blade: [.5, .8, .3] }, { toward: [-.9, .05, .25], extend: .8 });                 // a bash: upright, the head snapped back, the arms wide; the feet carry him back (footwork)
  const cutDown = both(add(READY, { twist: .6, lean: .3, spine: .1, hips: [.03, -.02, .14], headPitch: -.25, headYaw: -.3 }), { toward: [-.2, -.9, .35], extend: .9, blade: [-.92, -.08, .3] }, { toward: [-.8, -.2, -.3], extend: .8 }); // a cut: the shoulders turned the way the blade went (in at his sword side), and down; his own blade across him, level, off the ground and away from the other man
  const drawn = both(add(READY, { twist: -.25, lean: -.04, hips: [0, -.02, .02] }), { toward: [.55, .62, -.15], extend: .58, blade: [.1, .8, -.6] }, { toward: [-.2, -.55, .55], extend: .45 });   // drawn back to cut again: the high guard with the free forearm across the body (an opening: what a bash goes into)
  // the back foot goes to where the lunge will want it during the wind-up ("the back foot planted deep"): in the 3 frames of the
  // strike only the front foot travels, and it lands with the blow. (Left where the guard has it, it slid back 0.7 m after the hit.)
  const set = wind => ({ ...wind, footL: P.lunge.footL });
  const blows = {
    thrust: { kind: 'thrust', wind: set(thrustWind), mid: { ...thrustMid, footL: P.lunge.footL }, hit: thrustHit, frames: BLOW_FRAMES.thrust },
    cut: { kind: 'cut', wind: set(cutWind), hit: cutHit, through: cutThrough, frames: BLOW_FRAMES.cut },
    rise: { kind: 'cut', wind: set(riseWind), hit: riseHit, through: riseThrough, frames: BLOW_FRAMES.rise },
    overhead: { kind: 'press', lift: P.overheadLift, wind: P.overheadWind, hit: R(P.overheadHit, { toward: [-.427, -.171, .888], extend: .995, blade: 'arm' }), frames: BLOW_FRAMES.overhead },
    bash: { kind: 'bash', wind: set(bashWind), hit: bashHit, frames: BLOW_FRAMES.bash },
  };
  const takes = { struck, folded, braced, high: shield ? boardOn(P.shieldHigh) : high, crushed: shield ? boardOn(P.shieldCrush) : struck, voided, thrust: run, bash: bashed, cut: cutDown };
  const kit = { P, hand, guard, high, low, upright, drawn, blows, takes };
  // (round 03) the ways out of a bind that are written, and a board held low or turned up to a blow from above
  const out = {
    throwOff: R(add(READY, { twist: .45, lean: .08, hips: [0, .03, .06] }), { toward: [-.5, .45, .35], extend: .66, blade: [-.68, .72, -.14] }),             // his blade swept across and up to his other side, the other man's carried off with it (HR 1:57.667, HS 1:08.867)
    thrown: R(add(READY, { twist: .3, lean: -.12, hips: [0, -.04, .02], headPitch: .15 }), { toward: [.9, .35, .25], extend: .92, blade: [.75, .6, .1] }), // ... and the man whose blade was thrown off: the arm flung out wide
    bearDown: R(add(READY, { lean: .22, hips: [0, .05, .12], twist: .2 }), { toward: [-.15, -.55, .8], extend: .8, blade: [-.75, -.3, .58] }),              // the blades pressed down to the hip (HR 2:03.900)
    borneDown: R(add(READY, { lean: .12, hips: [0, -.03, .16], headPitch: .2 }), { toward: [.25, -.85, .45], extend: .78, blade: [-.55, -.15, .82] }),
  };
  if (shield) {
    out.boardLow = aimBoard(fig, { ...add(P.shieldBrace, { lean: .26, hips: [0, .02, .1] }), ...A.reach(fig, P.shieldBrace, { side: 'L', toward: [-.15, -.8, .6], extend: .72, blade: null }) }, { normal: [0, .1, 1] }); // the board dropped to the shins for a sweep
    out.boardUp = aimBoard(fig, add(P.shieldHigh, { hips: [0, -.02, .06] }), { normal: [0, .94, .34], up: [0, .34, -.94] });                              // its face turned up to a blow from above
  }
  kit.out = Object.fromEntries(Object.entries(out).map(([k, p]) => [k, hand === 'L' ? A.mirrorPose(p) : p]));
  // (round 03) CUTS BY DIRECTION: cineActing.swing() for this fighter. kit.cut(plane, o): 'overhead' | 'diagonal' (from the sword shoulder) | 'diagonalBack'
  // (from the other) | 'level' | 'backhand' | 'low' | 'rising', o: swing()'s options ({ close: true }: laid across, for a board's face or a blade held level;
  // tall; step; turn; level: 'deep'). kit.cuts.<plane>: the same with no options. Each is { kind: 'cut', wind, mid, hit, through, frames, meet, plane }:
  // hand it to blowKeys (stopped: true on a blade or a board) and stand the pair with standCut.
  const PLANE = { diagonal: 'diagonalR', diagonalBack: 'diagonalL' }, cache = new Map(), boardArm = shield ? Object.fromEntries(['armL', 'elbowL', 'wristL'].filter(k => braced[k] !== undefined).map(k => [k, braced[k]])) : {};
  const cutBase = { ...READY, ...boardArm };
  // (opt-in `edge`: the weapon is turned half a turn about its own length through every cut, so its cutting edge LEADS the blow. A sword's two edges are alike and nothing shows; an axe's one edge
  // (userData.edgeDir [0, 0, -1]) trailed every blow written for a sword, the grips-facing check's `edge-backward`. Default false: this kit is as it was. The cut is written once, then again with its own flat turned over.)
  const cutOf = o => { const c = A.swing(fig, o); if (!edge || o.flat) return c; const f = hand === 'L' ? [-c.flat[0], c.flat[1], c.flat[2]] : c.flat; return A.swing(fig, { ...o, flat: f.map(x => -x) }); };
  kit.cut = (plane, o = {}) => { const key = plane + JSON.stringify(o); if (!cache.has(key)) cache.set(key, cutOf({ plane: PLANE[plane] ?? plane, side: hand, base: hand === 'L' ? A.mirrorPose(cutBase) : cutBase, free: !shield, ...(plane === 'level' || plane === 'backhand' ? { tall } : {}), ...o })); return cache.get(key); };
  kit.cuts = {}; for (const plane of ['overhead', 'diagonal', 'diagonalBack', 'level', 'backhand', 'low', 'rising']) Object.defineProperty(kit.cuts, plane, { enumerable: true, get: () => kit.cut(plane) });
  /** A parry of this fighter's: kit.parry(kind, { point, mark }) (parryPose). */
  kit.parry = (kind, o = {}) => parryPose(fig, kind, { hand, ...o });
  /** What this kit has that the user rejected on 2026-11-27 (kept so that older scripts load): do not build on them. */
  kit.deprecated = ['blows.cut', 'blows.rise', 'blows.overhead', 'takes.voided', 'takes.thrust', 'takes.cut', 'takes.struck', 'takes.folded'];
  const M = A.mirrorPose, flip = b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v && typeof v === 'object' && !Array.isArray(v) && k !== 'frames' ? M(v) : v]));
  /** A blow whose arm ends somewhere else: kit.aimed('overhead', [right, up, forward]) -> the blow with its hit solved again, the arm straight toward that
   *  direction from the shoulder and the blade on its line. A blow onto a guard stops where the guard is: an overhead blow that ends level at the waist
   *  passes under a board held high (round 01: 15 cm short, then 6-18 cm off it). Written for a right-hander; a left-hander's kit mirrors it. */
  kit.aimed = (name, toward, { extend = .995 } = {}) => { const b = blows[name], nb = { ...b, hit: R(b.hit, { toward, extend, blade: 'arm' }) }; return hand === 'L' ? flip(nb) : nb; };
  if (hand === 'L') { // the same body with the sword in the other hand
    for (const k of ['guard', 'high', 'low', 'upright', 'drawn']) kit[k] = M(kit[k]);
    kit.blows = Object.fromEntries(Object.entries(blows).map(([k, b]) => [k, flip(b)]));
    kit.takes = Object.fromEntries(Object.entries(takes).map(([k, p]) => [k, M(p)]));
    kit.P = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, M(p)]));
  }
  /** How far ahead of the mark the point lands in a blow's hit (m), and how high (m). */
  kit.reach = name => { const b = kit.blows[name]; show(fig, { ...b.hit, twoHand: b.hit.twoHand ?? 0 }); const tip = (fig.props?.tip ?? fig['hand' + hand]).getWorldPosition(new T.Vector3()); return { ahead: -tip.z, up: tip.y, side: tip.x }; };
  return kit;
}
/**
 * The keys of one blow for a phrase: blowKeys(blow, f, { from, then, hold, press }) -> keys, the contact on frame f.
 *   from: the pose it starts from (the guard), then: the pose it ends in. A cut ('cut') goes through to the far side
 *   and is held there; a thrust, a bash and a blow onto a guard ('press') stop on the hit and press (`press`: how
 *   much further the body sinks into it through the hold, a share of the way from wind to hit: 0.05).
 */
export function blowKeys(blow, f, { from, then = from, hold = null, press = .05, frames = {}, stopped = false } = {}) {
  const n = { ...blow.frames, ...frames }, h = hold ?? n.hold, keys = [];
  const sunk = (p, k = press) => A.addPose(p, { lean: k * .7, hips: [0, k * .25, k * .3], headPitch: -k * .3 }); // the body goes on pressing; the arm's keys stay, so the blade keeps its line
  const f0 = f - n.strike - n.top - n.wind;
  keys.push({ f: f0, pose: from, name: 'start' });
  if (blow.lift) keys.push({ f: f - n.strike - n.top, pose: blow.lift, ease: 'slow', name: 'wind' }, { f: f - n.strike, pose: blow.wind, ease: 'even', name: 'top' });
  else keys.push({ f: f - n.strike - n.top, pose: blow.wind, ease: 'slow', name: 'wind' }, { f: f - n.strike, pose: A.blendPose(from, blow.wind, 1.05), ease: 'even', name: 'top' });
  if (blow.mid) keys.push({ f: f - (blow.midAt ?? n.strike / 2), pose: blow.mid, ease: blow.midAt ? 'in' : 'even', name: 'mid' }, { f, pose: blow.hit, ease: 'even', name: 'hit' }); // (round 03: a swing's mid, the arm out one frame before the contact: blow.midAt) // (a thrust: the fist on a straight line, at an even rate)
  else keys.push({ f, pose: blow.hit, ease: 'in', name: 'hit' });
  if (blow.through && n.through && !stopped) keys.push({ f: f + n.through, pose: blow.through, ease: 'out', name: 'through' }, { f: f + n.through + h, pose: sunk(blow.through, press * .6), ease: 'out', name: 'held' });
  else keys.push({ f: f + h, pose: sunk(blow.hit), ease: 'out', name: 'held' });
  keys.push({ f: keys.at(-1).f + n.settle, pose: then, ease: 'smooth', name: 'end' });
  return keys;
}
/** The spans of a blow's keys in which the blade must keep to the plane of its swing (for keepBlade): the strike, and a cut's follow-through. */
export const bladeSpans = (keys, { t0 = 0, fps = FPS } = {}) => { const at = n => { const k = keys.find(k => k.name === n); return k ? t0 + k.f / fps : null; }, out = []; if (at('top') !== null && at('mid') !== null) out.push({ from: at('top'), to: at('mid'), ease: 'even' }, { from: at('mid'), to: at('hit'), ease: 'even' }); else if (at('top') !== null && at('hit') !== null) out.push({ from: at('top'), to: at('hit'), ease: 'in' }); if (at('through') !== null) out.push({ from: at('hit'), to: at('through'), ease: 'out' }); return out; };

// ------------------------------------------------------------------ the older tables, solved again
/**
 * A blow of the older tables (brokenBattle.js SWINGS, cineFight.js MOVES: arms typed as angles) with its weapon arm
 * solved again for this figure: fitStrike(fig, strike, { side, base }) -> the same { wind, hit, ... } where
 *   hit   the arm at full stretch along the line from the shoulder to where the typed pose had the fist, and what it
 *         holds on the forearm's line (the tables ended a thrust at an elbow of 0 with the blade 40-80 degrees off it,
 *         and a chop at 3-6 degrees with the blade wherever the film's own wrist table put it)
 *   wind  left folded as typed (a wind-up is folded), its blade kept
 * Only the arm that strikes is touched (the hand that holds fig.props.weapon, or `side`: 'L' with blade: null for a
 * shield arm's bash); legs, trunk and the other arm are the table's. The tables type no wrist at all (every film
 * wrote its own table of wrists beside them): the fitted hit carries its own.
 * fitSwings(fig, SWINGS) does a whole table: pass it to createBattle(blows, { swings }).
 */
export function fitStrike(fig, strike, { side = null, extend = 1, blade = 'arm' } = {}) {
  const fist = (pose, k) => { show(fig, pose); const m = A.armOf(fig, k); return { at: m.fist.clone(), from: m.shoulder.clone(), elbow: m.elbow }; };
  const k = side ?? handOf(fig), h = fist(strike.hit, k), d = h.at.clone().sub(h.from).normalize();
  const hit = { ...strike.hit, ...A.reach(fig, strike.hit, { side: k, toward: [d.x, d.y, -d.z], extend, blade }) };
  return { ...strike, hit, fitted: { side: k, was: +h.elbow.toFixed(1) } };
}
export const fitSwings = (fig, swings, o = {}) => Object.fromEntries(Object.entries(swings).map(([k, s]) => [k, fitStrike(fig, s, o)]));

// ------------------------------------------------------------------ two blades on one point
/**
 * A bind: both blades through one point. bindPoses(a, b, { point: [x, y, z] (world), marks: [markA, markB], poses:
 * [poseA, poseB] (the bodies: stance, lean, twist), angle = 52 (degrees each blade stands above level, toward the
 * other fighter), along = [.5, .5] (where on each blade the cross is, a share of its length from the fist), apart =
 * .04 (m between the two blades' centre lines, so they lie against each other and not through) }) ->
 * { a, b, miss } poses with the weapon arms solved by reach() (the elbow is whatever the distance asks: folded, as a
 * bind is) and miss: how far apart the blade lines pass at the point (m). Blades cross in the plane of the fight:
 * seen from the side they are an X.
 */
export function bindPoses(a, b, { point, marks, poses, angle = 52, along = [.5, .5], apart = .04, lengths = null } = {}) {
  const P = new T.Vector3(...point), figs = [a, b], out = [];
  const line = new T.Vector3(marks[1].x - marks[0].x, 0, marks[1].z - marks[0].z).normalize(), across = new T.Vector3(-line.z, 0, line.x);
  figs.forEach((fig, i) => {
    const side = handOf(fig), mark = { y: 0, ...marks[i] }, H = heightOf(fig), len = lengths?.[i] ?? fig.props?.tip?.position.y ?? 1;
    const toward = line.clone().multiplyScalar(i ? -1 : 1), d = toward.multiplyScalar(Math.cos(angle * D2R)).add(new T.Vector3(0, Math.sin(angle * D2R), 0)).normalize();
    const fist = P.clone().addScaledVector(d, -along[i] * len).addScaledVector(across, (i ? -1 : 1) * apart / 2);
    // into the mark's frame: [right, up, forward] in shares of the height
    const c = Math.cos(mark.yaw), s = Math.sin(mark.yaw), rel = fist.clone().sub(new T.Vector3(mark.x, mark.y, mark.z));
    const loc = v => [v.x * c - v.z * s, v.y, -(v.x * s + v.z * c)];
    const at = loc(rel).map(x => x / H), dl = loc(d);
    // (the flat of each blade looks across the fight, so the two lie flat against flat; seen from the side both are broad)
    const fl = loc(across); out.push(armed(fig, poses[i], { side, at, blade: dl, flat: fl[0] < 0 ? fl.map(x => -x) : fl })); // (the same way round as the kit's poses hold it: a blend from a cut into the bind does not roll the blade over)
  });
  // how well it holds: the two blade lines at the point
  const lines = figs.map((fig, i) => { show(fig, out[i], { y: 0, ...marks[i] }); const side = handOf(fig), o = fig['hand' + side].getWorldPosition(new T.Vector3()); return [o, heldDir(fig, side).clone()]; });
  const n = new T.Vector3().crossVectors(lines[0][1], lines[1][1]), miss = n.lengthSq() > 1e-8 ? Math.abs(lines[1][0].clone().sub(lines[0][0]).dot(n.normalize())) : lines[0][0].distanceTo(lines[1][0]);
  return { a: out[0], b: out[1], miss };
}

// ------------------------------------------------------------------ what a blow meets, and where to stand for it
// (round 02: in round 01 every mark was typed, and five of the six blows meant to land stopped 15-83 cm short in the air
//  or stood 45-74 cm through a shield; nothing in the module could stand a pair or see a miss.)
const BODY = [['chest', [.2, .3, .1], .35], ['hips', [.2, .3, .1], 0], ['head', [.2, .28, .2], .3]];
/**
 * The core of a figure's body as boxes in its parts' own frames: [{ name, part, half: [x, y, z], cy }] (the part's box
 * is centred cy up its own y). The default is a cast-kit or box figure's chest, hips and head, each 5 cm inside what is
 * drawn, so "inside" means well inside; fig.userData.body replaces it for another build.
 */
export function bodyBoxes(fig) { return fig.userData?.body ?? BODY.map(([name, half, cy]) => ({ name, part: fig[name], half, cy })); }
/** A board on a hand (createMinecraftShield's own numbers by default): its half width and half height, and where its outer face is on the grip's y. shield.userData.board replaces it. */
export const boardOf = (shield, board = null) => board ?? shield?.userData?.board ?? { half: [.31, .47], face: -.185 };
/**
 * How what strikes meets what it strikes, as the two figures are posed now:
 * contact(attacker, target, { with: 'blade' | 'board', on: 'body' | 'board', parts, hands, from = .22, board }) ->
 * { depth, part, u, point, over }.
 *   depth  metres. Over 0: inside by that much (a body: to the nearest face of the box it is in, a hand: into a ball of
 *          12 cm; a board: past its outer face, inside its outline). Under 0: short by that much (the nearest it comes).
 *   with   'blade': the attacker's blade from 22% of its length to the point (fig.props.weapon, fig.props.tip);
 *          'board': the outer face of the attacker's own board (a bash)
 *   on     'body': the target's chest, hips and head (and hands unless hands: false; parts: ['chest', 'hips'] to
 *          choose); 'board': the board on the target's arm (fig.props.shield)
 *   u      where along the blade (0 the hand, 1 the point), point: that place in the world, part: what it met
 */
export function contact(attacker, target, { with: tool = 'blade', on = 'body', parts = null, hands = true, from = .22, upto = 1, board = null } = {}) {
  const pts = [], tmp = new T.Vector3(), near = [];
  // (round 03) along: where on the blade the meeting is, 0 the fist, 1 the point: the middle of the stretch of it that is as deep as its deepest point (to 1.2 cm). A cut: 0.3-0.7; a thrust: over 0.9. span: that stretch
  const alongOf = best => { const got = near.filter(([u, d]) => u !== null && d >= best.depth - .012).map(g => g[0]); return got.length ? { ...best, along: +(got.reduce((a, b) => a + b, 0) / got.length).toFixed(3), span: [Math.min(...got), Math.max(...got)] } : { ...best, along: best.u, span: null }; };
  if (tool === 'board') { const sh = attacker.props.shield, B = boardOf(sh, board); for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) pts.push({ p: sh.localToWorld(new T.Vector3(B.half[0] * (i / 5 - 1), B.face, B.half[1] * (j / 5 - 1))), u: null }); }
  else { const w = attacker.props.weapon, len = attacker.props.tip.position.y; for (let u = from; u <= upto + 1e-4; u += .02) pts.push({ p: w.localToWorld(new T.Vector3(0, len * u, 0)), u: +u.toFixed(2) }); }
  let best = { depth: -Infinity, part: '', u: null, point: null, over: false };
  if (on === 'blade') { // (round 03) his own blade: depth is 3.5 cm less the distance between the two there (over 0: they touch); other: where on his
    const tw = target.props.weapon, tl = target.props.tip.position.y, a0 = tw.localToWorld(new T.Vector3(0, tl * .12, 0)), ab = tw.localToWorld(new T.Vector3(0, tl, 0)).sub(a0), L2 = ab.lengthSq() || 1;
    for (const { p, u } of pts) { const k = clamp(p.clone().sub(a0).dot(ab) / L2), d = .035 - a0.clone().addScaledVector(ab, k).distanceTo(p); near.push([u, d]); if (d > best.depth) best = { depth: d, part: 'blade', u, point: p, over: d >= 0, other: +(.12 + .88 * k).toFixed(2) }; }
    return alongOf(best);
  }
  if (on === 'board') {
    const sh = target.props.shield, B = boardOf(sh, board), k = sh.getWorldScale(tmp).x;
    let plane = { depth: -Infinity, point: null }; // (the same against the board's whole plane, outline or not: where a blade that passes beside the board would have met it)
    for (const { p, u } of pts) {
      const q = sh.worldToLocal(p.clone()), over = Math.abs(q.x) <= B.half[0] && Math.abs(q.z) <= B.half[1], past = (q.y - B.face) * k;
      const d = over ? past : -sh.localToWorld(new T.Vector3(clamp(q.x, -B.half[0], B.half[0]), B.face, clamp(q.z, -B.half[1], B.half[1]))).distanceTo(p);
      near.push([u, d]); if (d > best.depth) best = { depth: d, part: 'board', u, point: p, over };
      if (past > plane.depth) plane = { depth: past, point: p };
    }
    return { ...alongOf(best), plane };
  }
  const boxes = bodyBoxes(target).filter(b => !parts || parts.includes(b.name));
  for (const { p, u } of pts) {
    let dm = -Infinity;
    for (const b of boxes) {
      const q = b.part.worldToLocal(p.clone()), k = b.part.getWorldScale(tmp).x, dx = Math.abs(q.x) - b.half[0], dy = Math.abs(q.y - b.cy) - b.half[1], dz = Math.abs(q.z) - b.half[2];
      const d = (dx <= 0 && dy <= 0 && dz <= 0 ? -Math.max(dx, dy, dz) : -Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0))) * k;
      if (d > dm) dm = d; if (d > best.depth) best = { depth: d, part: b.name, u, point: p, over: d >= 0 };
    }
    near.push([u, dm]);
    if (hands && (!parts || parts.includes('hands'))) for (const h of ['L', 'R']) { const d = .12 - target['hand' + h].getWorldPosition(tmp).distanceTo(p); if (d > best.depth) best = { depth: d, part: 'hand ' + h, u, point: p, over: d >= 0 }; }
  }
  return alongOf(best);
}
/**
 * Where two fighters stand for a blow to meet what it hits:
 * standFor(attacker, blow, target, { on: 'body' | 'board', bite, taking, with, stay, mark, line, off, aim, turn, ground }) ->
 * { attacker: { x, z, yaw }, target: { x, z, yaw }, apart, turn, off, depth, part, u, point: [x, y, z], lands }.
 *   blow    the attacker's pose on the contact frame: a kit's blow (its hit) or a pose (a phrase's own pose at the
 *           contact time, when the film has one: it carries the lead of the hips and the breath)
 *   taking  the pose the target is in on that frame (its guard, its braced board; default: the pose library's ready)
 *   on      'body' (default): the blade into his chest or hips (parts: [...] to choose; with: 'board' for a bash: the
 *           attacker's own board onto his body, hands and head included); 'board': the blade onto the outer face of the
 *           board on his arm
 *   bite    metres the blade is inside (a body: 0.05) or past the outer face (a board: 0.015; a bash: 0); under 0 it
 *           stops that far short (a thrust that is voided: bite: -.2)
 *   stay    'target' (default) or 'attacker': who stands at mark ({ x, z }); the other is stood for him
 *   line    [dx, dz], the way from the attacker to the target (default [1, 0]); off: metres the one who is stood is
 *           put across it
 *   at      the film time of the contact frame, handed to `show` (a director that breathes its figures by the clock
 *           puts a chest a few centimetres from where it is at t = 0); keepOn passes each frame's own
 *   show    (fig, pose, mark, at) => void: how a figure is posed (default: the rig's own poser, the held thing as the wrist
 *           has it). A film whose director turns a held blade out of its holder's body (ironFigure's last guard) passes
 *           its own, so what is measured is what is drawn.
 *   aim     true (default): the attacker is turned (`turn`, radians, added to the yaw that faces him at the target's
 *           mark) to the middle of the turns at which the blow lands at all. Two fighters who face each other's marks
 *           keep the sword arm 0.17 m to one side whatever the marks are, and a chest's core is 0.2 m to each side:
 *           unaimed, a thrust grazes. false: `turn` as given (0). In a markPath with `face`, a key's own yaw is this
 *           offset: { f, x, z, yaw: stand.turn }.
 * The two are put face to face, the one who is stood is brought in from `range[1]` (5 m) until the blade first bites
 * `bite`, to a millimetre. lands: false when it never does (the blow passes over or beside what it should hit: change
 * the pose, not the marks). Reads fig.props.weapon / tip / shield; poses both figures (pose them again afterwards).
 */
export function standFor(attacker, blow, target, { on = 'body', bite = null, taking = null, with: tool = 'blade', stay = 'target', mark = { x: 0, z: 0 }, line = [1, 0], off = 0, aim = true, turn = 0, ground = 0, parts = null, board = null, range: reach = [.3, 5], coarse = .05, show: place = show, at = 0, span = null } = {}) {
  let range = reach;
  const poseA = blow?.hit ?? blow, poseB = taking ?? A.posesFor(target).ready;
  const want = bite ?? (on === 'board' ? .015 : tool === 'board' ? 0 : .05);
  const n = Math.hypot(line[0], line[1]) || 1, lx = line[0] / n, lz = line[1] / n, px = -lz, pz = lx;
  const P = parts ?? (on === 'body' && tool === 'blade' ? ['chest', 'hips'] : null), opts = { with: tool, on, parts: P, hands: !P, board, ...(span ? { from: span[0], upto: span[1] } : {}) }; // (span: [from, to] of the blade's length that is to meet: a cut's middle third, standCut)
  const bare = p => { const { x, z, yaw, y, ...rest } = p; return rest; };
  const put = (D, th) => {
    const s = stay === 'target' ? -1 : 1, moved = { x: mark.x + s * lx * D + px * off, z: mark.z + s * lz * D + pz * off }, fixed = { x: mark.x, z: mark.z };
    const a = stay === 'target' ? moved : fixed, b = stay === 'target' ? fixed : moved;
    a.yaw = facing(b.x - a.x, b.z - a.z) + th; b.yaw = facing(a.x - b.x, a.z - b.z); a.y = b.y = ground;
    place(attacker, bare(poseA), a, at); place(target, bare(poseB), b, at); attacker.updateMatrixWorld(true); target.updateMatrixWorld(true);
    return { a, b };
  };
  const g = (D, th, plane = false) => { put(D, th); const c = contact(attacker, target, opts); return plane ? c.plane.depth : c.depth; };
  const find = (th, plane = false, w = want) => { // brought in from afar until it first bites; then halved to a millimetre
    let hi = range[1], lo = null; for (let d = range[1]; d >= range[0] - 1e-9; d -= coarse) { if (g(d, th, plane) >= w) { lo = d; break; } hi = d; }
    if (lo === null) return null;
    for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (g(m, th, plane) >= w) lo = m; else hi = m; }
    return g(lo, th, plane) - w < .02 ? lo : null; // (a blade that comes over the edge of a board when it is already far past its face has not landed on it)
  };
  // aim: of the turns at which the blow lands at all (3 cm of bite at least, so a blow that is to stop short is aimed
  // too), the middle one. (Steering by the place of contact turned a cut the wrong way: its nearest point moves along the blade.)
  let th = turn;
  if (aim) {
    const w = Math.max(want, .03), near = find(turn, false, -.3) ?? range[1], keep = range; let run = [], best = [];
    range = [Math.max(keep[0], near - .9), Math.min(keep[1], near + .1)];
    for (let i = -6; i <= 6; i++) { const a = i * .04; if (find(turn + a, on === 'board' ? false : false, w) !== null) { run.push(a); if (run.length > best.length) best = [...run]; } else run = []; }
    range = keep; if (best.length) th = turn + (best[0] + best.at(-1)) / 2;
  }
  let D = find(th);
  if (D === null) { const m = put(range[0], th), c = contact(attacker, target, opts); return { attacker: m.a, target: m.b, apart: range[0], turn: th, off, depth: c.depth, part: c.part, u: c.u, point: c.point ? c.point.toArray() : null, lands: false }; }
  const m = put(D, th), c = contact(attacker, target, opts);
  return { attacker: m.a, target: m.b, apart: D, turn: th, off, depth: c.depth, part: c.part, u: c.u, point: c.point.toArray(), lands: true };
}
/**
 * A press, a hold, a body that stays on the point: the same standing found again for every frame of a span, so the
 * blade follows a board that is pushed back, and a body that folds over a thrust stays on it.
 * keepOn(attacker, blow: t => pose, target, { taking: t => pose, mark: t => ({ x, z }) (the one who stays), from, to,
 * fps, ...standFor's options (on, bite, stay, line, off, turn) }) -> [{ t, x, z, yaw, turn, depth, lands }], one for
 * each frame from `from` to `to`: the marks of the one who is stood (keys for markPath, ease 'even'). The attacker's
 * `turn` is found once, on the first frame (or given, with aim: false), and kept.
 */
export function keepOn(attacker, blow, target, { taking, mark, from, to, fps = FPS, ...o } = {}) {
  const out = [], N = Math.round((to - from) * fps); let turn = o.turn ?? 0, aim = o.aim ?? true, last = null;
  for (let i = 0; i <= N; i++) {
    const t = from + i / fps, r = standFor(attacker, blow(t), target, { ...o, at: t, taking: taking(t), mark: mark(t), turn, aim, ...(last ? { range: [Math.max(.2, last - .5), last + .5], coarse: .04 } : {}) });
    turn = r.turn; aim = false; if (r.lands) last = r.apart;
    const m = (o.stay ?? 'target') === 'target' ? r.attacker : r.target;
    if (!r.lands && out.length) { out.push({ ...out.at(-1), t, lands: false }); continue; } // (the blade is beside or over what it was on, on this frame: he stays where he was)
    out.push({ t, x: m.x, z: m.z, yaw: m.yaw, turn, depth: r.depth, lands: r.lands });
  }
  return out;
}

// ------------------------------------------------------------------ footwork: planted feet that step
/**
 * Feet that stay where they are planted and step, one at a time, as the body moves: footwork(fig, perf, mark,
 * { from, to, step = 4, lift = .035, slack = .045, lag = .15 }) -> t => pose with its own place (resolve(fig, {}, pose)).
 *   perf(t)  the performance: poses with a stance (footL, footR, hips: cineActing poses)
 *   mark(t)  where the fighter stands: { x, z, yaw, y? }
 * At every frame each foot has a place it wants (the stance of that frame, standing on the mark of that frame). A foot
 * stays planted in the world until what it wants is more than `slack` (a share of the body's height) from where it
 * stands `step` frames from now; then it steps there in `step` frames (fewer for a short one), lifting `lift`, while
 * the other foot stays down (a body that travels fast, thrown back by a blow, takes steps of 2 or 3 frames: the foot
 * that waits is never left more than `lag` of the body's height behind). So a lunge's front foot lands with the blow, an advance is a run of steps, and two
 * fighters circling each other walk round on their feet instead of turning on ice. Blending two stances by itself
 * slides both soles over the ground. Poses without a stance (a leap, a body in the air) pass through as they are and
 * the feet are planted afresh where they come down. fn.steps: [{ foot, from, to (times), dist }] (for sound and dust).
 */
export function footwork(fig, perf, mark, { from, to, step = 4, lift = .035, slack = .045, lag = .15, fps = FPS } = {}) {
  const H = heightOf(fig), N = Math.max(1, Math.round((to - from) * fps)), W = { L: [], R: [] }, has = [];
  const world = (m, f) => { const c = Math.cos(m.yaw), s = Math.sin(m.yaw), r = f[0] * H, fw = f[1] * H; return [m.x + r * c - fw * s, m.z - r * s - fw * c]; };
  for (let i = 0; i <= N; i++) {
    const t = from + i / fps, p = perf(t), m = mark(t);
    has[i] = !!(p.footL && p.footR) && p.x === undefined;
    if (has[i]) { W.L[i] = world(m, p.footL); W.R[i] = world(m, p.footR); }
  }
  // plan: one foot in the air at a time; the foot that will be furthest from where it wants to be goes first
  const plan = { L: [], R: [] }, steps = [];
  const state = { L: null, R: null }; let busy = -1;
  const need = slack * H;
  for (let i = 0; i <= N; i++) {
    if (!has[i]) { state.L = state.R = null; busy = -1; continue; }
    for (const k of ['L', 'R']) if (!state[k]) state[k] = { at: W[k][i] };
    if (i >= busy) {
      let best = null;
      for (const k of ['L', 'R']) {
        let j = Math.min(N, i + step); while (j > i && !has[j]) j--;
        const want = W[k][j], d = Math.hypot(want[0] - state[k].at[0], want[1] - state[k].at[1]);
        const next = has[Math.min(N, i + 1)] ? W[k][Math.min(N, i + 1)] : want, begun = Math.hypot(next[0] - state[k].at[0], next[1] - state[k].at[1]) > need * .3; // (a foot does not leave a stance that is still held: what it wants has begun to move)
        if (d > need && begun && (!best || d > best.d)) best = { k, d, want, j };
      }
      if (best) {
        // how long this foot may be in the air: the other one stays planted meanwhile, and what it wants must not run more than `lag` of the body's height away from it
        const o = best.k === 'L' ? 'R' : 'L', i2 = Math.min(N, i + 2), speed = has[i2] ? Math.hypot(W[o][i2][0] - W[o][i][0], W[o][i2][1] - W[o][i][1]) / Math.max(1, i2 - i) : 0;
        const room = Math.max(0, lag * H - Math.hypot(W[o][i][0] - state[o].at[0], W[o][i][1] - state[o].at[1]));
        let n = Math.max(2, Math.min(step, Math.round(2 + best.d / (.08 * H)), best.j - i, speed > 1e-4 ? Math.floor(room / speed) : step));
        const far = j => { const q = has[Math.min(N, j)] ? W[o][Math.min(N, j)] : null; return q ? Math.hypot(q[0] - state[o].at[0], q[1] - state[o].at[1]) : 0; };
        while (n > 2 && far(i + n) > lag * H) n--; // (a body that speeds up while this foot is in the air: land sooner)
        const land = W[best.k][Math.min(N, i + n)] && has[Math.min(N, i + n)] ? W[best.k][Math.min(N, i + n)] : best.want;
        if (Math.hypot(land[0] - state[best.k].at[0], land[1] - state[best.k].at[1]) < need * .5) continue; // (what it wants has not moved yet by the time it would land: wait)
        plan[best.k].push({ i0: i, i1: i + n, a: state[best.k].at, b: land }); steps.push({ foot: best.k, from: from + i / fps, to: from + (i + n) / fps, dist: Math.hypot(land[0] - state[best.k].at[0], land[1] - state[best.k].at[1]) });
        state[best.k] = { at: land }; busy = i + n;
      }
    }
  }
  const footAt = (k, x) => { // the sole's place in the world at frame x (not a whole number), and its lift
    let at = null, up = 0, first = W[k].find(Boolean);
    for (const s of plan[k]) { if (x >= s.i1) at = s.b; else if (x > s.i0) { const u = (x - s.i0) / (s.i1 - s.i0), e = smooth(u); return [[lerp(s.a[0], s.b[0], e), lerp(s.a[1], s.b[1], e)], lift * Math.sin(u * PI)]; } else { at ??= s.a; break; } }
    return [at ?? first, up];
  };
  const fn = t => {
    const p = perf(t), m = mark(t);
    if (!(p.footL && p.footR) || p.x !== undefined) return p;
    const x = clamp((t - from) * fps, 0, N), c = Math.cos(m.yaw), s = Math.sin(m.yaw), out = { ...p, x: m.x, z: m.z, yaw: m.yaw, ...(m.y !== undefined ? { y: m.y } : {}) };
    for (const k of ['L', 'R']) {
      const [w, up] = footAt(k, x); if (!w) continue;
      const dx = w[0] - m.x, dz = w[1] - m.z;
      out['foot' + k] = [(dx * c - dz * s) / H, -(dx * s + dz * c) / H, (p['foot' + k][2] ?? 0) + up];
    }
    return out;
  };
  fn.steps = steps;
  return fn;
}
/** A mark that travels: markPath([{ f | t, x, z, yaw?, ease? }], { t0, fps, face: t => [x, z] }) -> t => { x, z, yaw }.
 *  With `face` the yaw is toward that point (the other fighter) plus the key's own `yaw` as an offset. */
export function markPath(keys, { t0 = 0, fps = FPS, face = null, y } = {}) {
  const K = keys.map(k => ({ ...k, t: k.t ?? t0 + k.f / fps })).sort((a, b) => a.t - b.t);
  return t => {
    let a = K[0], b = K[0], k = 0;
    if (t >= K.at(-1).t) a = b = K.at(-1); else if (t > K[0].t) for (let i = 1; i < K.length; i++) if (t < K[i].t) { a = K[i - 1]; b = K[i]; k = (EASES[b.ease ?? 'smooth'])((t - a.t) / (b.t - a.t)); break; }
    const x = lerp(a.x, b.x, k), z = lerp(a.z, b.z, k), off = lerp(a.yaw ?? 0, b.yaw ?? 0, k);
    const f = face ? face(t) : null;
    return { x, z, yaw: f ? facing(f[0] - x, f[1] - z) + off : off, ...(y !== undefined ? { y } : {}) };
  };
}

// ------------------------------------------------------------------ a body thrown down
/**
 * A struck body thrown off its feet: knockdown(fig, { at, from: [x, z], dir: [dx, dz], dist = 2.2, apex = .45,
 * slide = .6, ground, yaw (the way it faced), air = 10 (frames), lie = 10, rise: null | { knees: 6, feet: 6, into },
 * from0: the pose it was struck in }) -> t => pose with its own place.
 * The references' numbers (REFERENCE.md 5c, 5e): a man cut down is on the ground 1.5 m away 8 frames after the blow;
 * the ground breaks on the landing frame; a body that gets up lies 10 frames, is on hands and knees in 6 and on its
 * feet in 6 more. It leaves the ground on the contact frame, bent back, arms thrown wide, turns onto its back in
 * the air, lands shoulders first, slides `slide` m and stays (rise: null) or gets up.
 * fn.land (the landing time), fn.spot ([x, z] where it lies), fn.events ([{ t, kind: 'land' | 'skid', at, dir, strength }]).
 */
export function knockdown(fig, { at, from, dir, dist = 2.2, apex = .45, slide = .6, ground = 0, yaw, air = 10, lie = 10, rise = null, from0 = null, fps = FPS } = {}) {
  const H = heightOf(fig), G = typeof ground === 'function' ? ground : () => ground, n = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / n, dz = dir[1] / n;
  const tL = at + air / fps, tS = tL + 9 / fps, face = yaw ?? facing(-dx, -dz);
  const P = A.POSES, FLY = { ...A.POSES.recoil, footL: undefined, footR: undefined, hips: undefined, legL: .75, kneeL: .5, legR: .2, kneeR: .9, armL: [1.9, -1.0], elbowL: .25, armR: [2.3, 1.1], elbowR: .3, headPitch: -.45, lean: -.2, twist: .2 };
  delete FLY.footL; delete FLY.footR; delete FLY.hips;
  const DOWN = { lie: 'back', legL: .28, kneeL: .5, legR: -.06, kneeR: .12, armL: [.5, -.95], elbowL: .35, armR: [1.0, .8], elbowR: .7, headPitch: -.1, headYaw: .3, twist: .12 };
  const KNEES = { ...P.crouchLand };
  const F0 = from0 ? (({ x, z, yaw, y, ...q }) => q)(stanceless(fig, (({ x, z, yaw, y, ...p }) => p)(from0))) : null; // the pose he was struck in, off its feet
  const place = t => {
    const u = clamp((t - at) / (tL - at)), s = t < tL ? dist * u : dist + slide * (1 - (1 - clamp((t - tL) / (tS - tL))) ** 2);
    const x = from[0] + dx * s, z = from[1] + dz * s;
    return { x, z, y: G(x, z) + (t < tL ? 4 * apex * u * (1 - u) : 0), air: t < tL };
  };
  const fn = t => {
    const p = place(t), base = { x: p.x, z: p.z, y: p.y, yaw: face };
    if (t < at || (from0 && t <= at + 1e-6)) return from0 ? { ...from0 } : { ...base, ...P.recoil }; // (with from0 the body is still where and as it stood on the contact frame: the blade is in it there, and through a hit-stop)
    if (t < tL) { // in the air: bent back at once, turning onto its back as it goes
      const u = (t - at) / (tL - at), fly = -lerp(from0 ? .12 : .35, 1.5, u ** .8);
      // the body turns about its feet: carry the feet forward and up so that the middle of the body rides the arc
      const lift = .5 * H * Math.sin(-fly) * .0, k = clamp(u * 3);
      return { ...base, ...A.blendPose(F0 ?? FLY, FLY, k, fig), fly, y: p.y + lift + .12 * H * Math.sin(u * PI), airborne: true };
    }
    const since = (t - tL) * fps, bounce = .06 * H * Math.exp(-since / 2.2) * Math.abs(Math.sin(since / 5 * PI));
    const down = { ...base, ...A.addPose(DOWN, { armL: [.12 * Math.exp(-since / 4), 0], legL: .25 * Math.exp(-since / 3), headPitch: -.25 * Math.exp(-since / 3) }), y: p.y + bounce, skid: t < tS };
    if (!rise || t < tL + lie / fps) { const u = Math.max(0, t - tS), w = Math.sin(u * 2 * PI * .9), q = Math.sin(u * 2 * PI * .37 + 1); // (he lies, and lives: the chest heaves, a knee comes up, the head rolls)
      return A.addPose(down, { spine: .05 * w * smooth(u * 2), armL: [.1 * q * smooth(u), .05 * w * smooth(u)], armR: [.07 * w * smooth(u), 0], kneeL: .25 * (.5 + .5 * q) * smooth(u * .8), legL: .12 * (.5 + .5 * q) * smooth(u * .8), headYaw: .25 * q * smooth(u), headPitch: .05 * w * smooth(u) }); }
    const tK = tL + (lie + (rise.knees ?? 6)) / fps, tF = tK + (rise.feet ?? 6) / fps, up = rise.into ?? P.ready;
    if (t < tK) { const k = smooth((t - (tL + lie / fps)) / (tK - (tL + lie / fps))); return { ...base, x: place(tS).x, z: place(tS).z, ...stanceless(fig, KNEES), fly: -lerp(PI / 2, .5, k), y: G(base.x, base.z) + lerp(.15 * H, 0, k), kneel: k }; }
    if (t < tF) return { ...base, ...A.blendPose(KNEES, up, smooth((t - tK) / (tF - tK)), fig) };
    return { ...base, ...(typeof up === 'function' ? up(t) : up) };
  };
  const spot = [from[0] + dx * (dist + slide), from[1] + dz * (dist + slide)], hit = [from[0] + dx * dist, from[1] + dz * dist];
  fn.land = tL; fn.rest = tS; fn.spot = spot; fn.place = place;
  fn.events = [{ t: tL, kind: 'land', at: [hit[0], G(hit[0], hit[1]), hit[1]], dir: [dx, dz], strength: 1.2 }, ...[1, 2, 3].map(i => { const s = dist + slide * i / 4; return { t: tL + i * 3 / fps, kind: 'skid', at: [from[0] + dx * s, G(from[0] + dx * s, from[1] + dz * s), from[1] + dz * s], dir: [dx, dz], strength: .5 }; })];
  return fn;
}
/** A stance pose as bare rig keys (for a body that has left the ground). */
function stanceless(fig, pose) { if (!(pose.footL || pose.footR || pose.hips)) return pose; const r = A.resolve(fig, O, pose), { ankles, crouch, ...q } = r.q; return q; }

// ------------------------------------------------------------------ what a blade leaves in the air, and a slam on the ground
/**
 * The smear of a blade: the surface its edge swept over the last frames, in the weapon's own colour (REFERENCE.md
 * rule 15: on every strike frame, as long as that frame's travel; a fan and not a line).
 * createSweep(scene, { frames = 2, sub = 4, color, opacity = .55 }) -> { show(samples, o), hide() } where samples is
 * a list of [guard, tip] world points, oldest first (pose the figure at t - k / fps for each: the film is a pure
 * function of time), newest last. Its opacity falls off toward the oldest edge.
 */
export function createSweep(scene, { max = 24, color = 0xffffff, opacity = .55 } = {}) {
  const geo = new T.BufferGeometry(), pos = new Float32Array(max * 2 * 3), col = new Float32Array(max * 2 * 4), idx = [];
  for (let i = 0; i < max - 1; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 4)); geo.setIndex(idx);
  const mat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.name = 'blade sweep'; mesh.renderOrder = 5; scene.add(mesh);
  const c = new T.Color();
  return {
    mesh,
    hide() { mesh.visible = false; },
    show(samples, { color: tint = color, strength = 1 } = {}) {
      const n = Math.min(max, samples.length); if (n < 2) { mesh.visible = false; return; }
      c.set(tint);
      for (let i = 0; i < n; i++) { const [g, t] = samples[samples.length - n + i], a = opacity * strength * (i / (n - 1)) ** 1.5;
        pos.set([g.x, g.y, g.z, t.x, t.y, t.z], i * 6); col.set([c.r, c.g, c.b, a * .35, c.r, c.g, c.b, a], i * 8); }
      geo.setDrawRange(0, (n - 1) * 6); geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; mesh.visible = true;
    },
  };
}
/**
 * The ring of a slam (REFERENCE.md rule 16, PI shot 18 frames 1150-1153): one body-height across on the contact
 * frame, 0.6 of a height wider every frame, gone after `frames` (4). Flat on the ground or standing square to `normal`.
 * createRing(scene, { color }) -> { at(t, { t0, point: [x, y, z], H, normal }) }.
 */
export function createRing(scene, { color = 0xfff4dc, frames = 4, fps = FPS } = {}) {
  const mesh = new T.Mesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(1.6), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
  mesh.visible = false; mesh.name = 'impact ring'; mesh.renderOrder = 6; scene.add(mesh);
  return { mesh, at(t, { t0, point, H = 2, normal = [0, 1, 0] }) {
    const u = (t - t0) * fps; mesh.visible = u >= 0 && u < frames; if (!mesh.visible) return;
    mesh.position.set(point[0], point[1], point[2]); mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...normal).normalize());
    mesh.scale.setScalar((.5 + .3 * u) * H); mesh.material.opacity = .85 * (1 - u / frames) ** 1.3;
  } };
}

// ------------------------------------------------------------------ the check
/**
 * What can be measured of a blow. auditBlows({ render, blows, fighters, from, to, fps = 30, limits }) -> findings.
 *   render(t)   poses the film for time t (every figure where it is then)
 *   blows       [{ at (the contact, s), by, to?, kind: 'thrust' | 'cut' | 'press' | 'bash' | 'bind', name, stopped?
 *                 (true: the blow is stopped short by a guard or a bind: its arm need not be straight), side? }]
 *   fighters    the figures that fight (for `still`)
 * Kinds of finding, each with the reference's number beside it (BLOW_LIMITS):
 *   bent-arm     the striking arm's elbow at the contact is over 20 degrees (the references: 0-15; the user: "the
 *                sword is straight out but the elbow is still bent")
 *   loose-blade  the blade is more than 10 degrees off the forearm at the contact and through the hold of a thrust,
 *                15 for a cut pressed on a guard (the user: "as if the sword is going to fall out of the hand")
 *   slow-strike  the strike takes more than 4 frames (or fewer than 2: a jump)
 *   jump         the fist travels over 1.2 m in one frame of the wind-up or the strike (Theater mode has no blur)
 *   no-wind      fewer than 3 frames in which the weapon moves in the 12 before the strike, or a fist that is not
 *                drawn back 8 cm against the way it will strike in the 20 frames before it
 *   off-plane    through the strike the blade leaves the plane of its swing by more than 20 degrees
 *   no-answer    two frames after the contact (and the hit-stop) the struck body has neither bent (the head 6 cm
 *                against the hips) nor thrown an arm (a hand 6 cm against the chest)
 *   still        a fighter's fist, head and hips are all still for more than 8 frames between `from` and `to`
 *   no-contact   a blow that is meant to land (not `unfelt`, not `stopped`) is more than 5 cm short of what it is for on its
 *                contact frame, or on a frame of its declared `hold` (frames: a thrust held in him, a blade pressed on a
 *                board): the blade against his chest, hips, head and hands; a 'press' against the board on his arm; a
 *                'bash' the attacker's board against him. value: the worst shortfall (m). Measured by contact().
 *   through-guard  the blade is more than 5 cm past the outer face of the board on the struck man's arm, inside its
 *                outline, on one of those frames (any kind of blow but a bash). value: how far (m)
 *   early-answer the struck man starts before he is struck: between 3 frames and 1 frame before the contact his trunk
 *                bends away from the attacker (the head against the hips, along the line of the blow) by more than 5 cm,
 *                or his chest goes back 5 cm more than it went in the two frames before those. value: m
 * A blow may carry hold (film frames after the contact through which it is still on what it struck) and stop (s, its hit-stop).
 * Each finding: { kind, who, at, name, value, limit, why }.
 */
export function auditBlows({ render, blows = [], fighters = [], from = null, to = null, fps = FPS, limits = {}, swords = false } = {}) {
  const L = { ...BLOW_LIMITS, ...limits }, found = [], F = 1 / fps, V = () => new T.Vector3();
  const note = (kind, b, who, value, limit, why) => found.push({ kind, who: who?.name ?? String(who), at: b?.at ?? null, name: b?.name ?? null, value: typeof value === 'number' ? +value.toFixed(2) : value, limit, why });
  const tipOf = fig => (fig.props?.tip ?? fig['hand' + handOf(fig)]).getWorldPosition(V());
  for (const b of blows) {
    const fig = b.by; if (!fig || b.kind === 'bind' || b.kind === 'kick' || b.kind === 'shove') continue;
    const side = b.side ?? (b.kind === 'bash' ? (handOf(fig) === 'L' ? 'R' : 'L') : handOf(fig));
    const Q = [], pt = f => { render(b.at + f * F); fig.updateMatrixWorld(true); const fist = fig['hand' + side].getWorldPosition(V()); Q.push(fist); return b.kind === 'bash' ? fist.clone() : tipOf(fig); };
    // the tip's travel a frame, 24 frames before the contact to 8 after (the fist's places beside it)
    const P = []; for (let f = -24; f <= 8; f++) P.push(pt(f));
    const v = P.map((p, i) => (i ? p.distanceTo(P[i - 1]) : 0)), i0 = 24, top = Math.max(...v.slice(i0 - 5, i0 + 1));
    const fast = strikeRun(P, i0);
    const strike = fast.length ? fast.at(-1) - fast[0] + 1 : 0;
    if (strike > L.strike[1] || strike < L.strike[0]) note('slow-strike', b, fig, strike, `${L.strike[0]}-${L.strike[1]} frames`, `the strike takes ${strike} frame${strike === 1 ? ' (a jump)' : 's'} (every blow of the references: 3)`);
    // the wind-up: frames before the strike in which the tip moves (over 5% of the strike's top speed), and how far it is drawn back
    const s0 = fast.length ? fast[0] : i0 - 3; let wind = 0; for (let i = s0 - 1; i > 0 && i >= s0 - 12; i--) if (v[i] > .04 * top) wind++; // (a top held for a frame or two is still a wind-up)
    // ... and the fist is drawn back first, against the way it will strike ("the anticipation goes the other way"): how far ahead of where the
    // strike starts it was, at its furthest, in the 20 frames before
    const u = Q[i0].clone().sub(Q[s0 - 1]); let back = 0; if (u.length() > .05) { u.normalize(); for (let j = Math.max(0, s0 - 21); j < s0 - 1; j++) back = Math.max(back, Q[j].clone().sub(Q[s0 - 1]).dot(u)); } else back = Infinity;
    if (wind < L.wind) note('no-wind', b, fig, wind, `${L.wind} frames`, `${wind} frames of wind-up before the strike (the references: 3-9)`);
    else if (back < L.back) note('no-wind', b, fig, back, `${L.back} m`, `the fist is drawn back ${(back * 100).toFixed(0)} cm before it strikes: the blow comes from where the hand was`);
    // no frame in which the fist jumps (the wind-up and the strike)
    { let far = 0, at = 0; for (let i = i0 - 13; i <= i0; i++) { const d = Q[i].distanceTo(Q[i - 1]); if (d > far) { far = d; at = i - i0; } } if (far > L.jump) note('jump', b, fig, far, `${L.jump} m`, `the fist travels ${(far * 100).toFixed(0)} cm in one frame (${at} from the contact): with no motion blur that is a jump`); }
    // at the contact and through the first frames of the hold: the elbow, and the blade against the forearm
    render(b.at); fig.updateMatrixWorld(true);
    const m = A.armOf(fig, side);
    if (!b.stopped && !b.close && m.elbow > L.elbow) note('bent-arm', b, fig, m.elbow, `${L.elbow} degrees`, `the ${b.kind} lands on an elbow bent ${m.elbow.toFixed(0)} degrees (the references: 0-15)`);
    if (b.kind !== 'bash' && !b.stopped && !b.close && m.line !== undefined) {
      const lim = b.kind === 'thrust' ? L.line : L.cutLine; let worst = m.line;
      if (b.kind !== 'cut') for (let f = 1; f <= 6; f++) { render(b.at + f * F); fig.updateMatrixWorld(true); worst = Math.max(worst, A.armOf(fig, side).line ?? 0); }
      if (worst > lim) note('loose-blade', b, fig, worst, `${lim} degrees`, `the blade is ${worst.toFixed(0)} degrees off the forearm at the contact${b.kind !== 'cut' ? ' or in the hold' : ''} (the references: 0-5)`);
    }
    // through the strike the blade keeps to one plane
    if (b.kind !== 'bash' && fast.length >= 2) {
      const D = []; for (let i = fast[0]; i <= i0; i++) { render(b.at + (i - i0) * F); fig.updateMatrixWorld(true); D.push(heldDir(fig, side).clone()); }
      const n = new T.Vector3().crossVectors(D[0], D.at(-1));
      if (n.lengthSq() > .02) { n.normalize(); let off = 0; for (const d of D) off = Math.max(off, Math.abs(90 - d.angleTo(n) / D2R)); if (off > L.offPlane) note('off-plane', b, fig, off, `${L.offPlane} degrees`, `the blade leaves the plane of its swing by ${off.toFixed(0)} degrees in the strike`); }
    }
    // (round 02) does it meet what it is for, is it stopped by what stops it, and does he wait for it?
    if (b.to && !b.unfelt && !b.stopped) {
      const sh = b.to.props?.shield, guarded = !!sh && (function seen(o) { for (; o; o = o.parent) if (o.visible === false) return false; return true; })(sh);
      const opts = b.kind === 'bash' ? { with: 'board' } : (b.kind === 'press' || b.on === 'board') && guarded ? { on: 'board' } : {};
      let short = 0, shortAt = 0, deep = 0, deepAt = 0;
      for (let f = 0; f <= (b.kind === 'bash' || b.kind === 'cut' ? 0 : b.hold ?? 0); f++) {
        render(b.at + f * F); fig.updateMatrixWorld(true); b.to.updateMatrixWorld(true); // (film frames: a hit-stop repeats the contact frame and is caught up inside the hold)
        const c = contact(fig, b.to, opts); if (-c.depth > short) { short = -c.depth; shortAt = f; }
        if (b.kind !== 'bash' && guarded) { const g = opts.on ? c : contact(fig, b.to, { on: 'board' }); if (g.over && g.depth > deep && g.depth < .9 * (fig.props?.tip?.position.y ?? 1)) { deep = g.depth; deepAt = f; } }
      }
      if (short > L.touch) note('no-contact', b, fig, short, `${L.touch} m`, `${b.name ?? 'the blow'} stops ${(short * 100).toFixed(0)} cm short of ${opts.on ? 'the board' : b.to.name ?? 'him'}${shortAt ? `, ${shortAt} frames into its hold` : ' on its contact frame'}: a blow in the air`);
      if (deep > L.through) note('through-guard', b, fig, deep, `${L.through} m`, `the blade is ${(deep * 100).toFixed(0)} cm past the outer face of the board${deepAt ? `, ${deepAt} frames into the press` : ' on the contact frame'}: through it, not on it`);
    }
    if (b.to && !b.unfelt) {
      const at = n => { render(b.at + n * F); b.to.updateMatrixWorld(true); fig.updateMatrixWorld(true); return { chest: b.to.chest.getWorldPosition(V()), up: b.to.head.getWorldPosition(V()).sub(b.to.hips.getWorldPosition(V())), from: fig.chest.getWorldPosition(V()) }; };
      const p5 = at(-5), p3 = at(-3), p1 = at(-1), away = p3.chest.clone().sub(p3.from).setY(0); // the line of the blow: from the attacker to him, level
      if (away.lengthSq() > 1e-6) { away.normalize();
        const bend = p1.up.dot(away) - p3.up.dot(away), went = (p1.chest.dot(away) - p3.chest.dot(away)) - Math.max(0, p3.chest.dot(away) - p5.chest.dot(away)), early = Math.max(bend, went);
        if (early > L.early) note('early-answer', b, b.to, early, `${L.early} m`, `struck by ${b.name ?? 'a blow'}, he has ${bend >= went ? 'bent away' : 'gone back'} ${(early * 100).toFixed(0)} cm in the two frames before it reaches him`); }
    }
    // the struck body answers
    if (b.to && !b.unfelt) {
      // (against the body's own middle: a body slid back upright has not answered; one bent back, or with an arm thrown up, has)
      const parts = g => { const hips = g.hips.getWorldPosition(V()), chest = g.chest.getWorldPosition(V()); return [g.head.getWorldPosition(V()).sub(hips), g.handL.getWorldPosition(V()).sub(chest), g.handR.getWorldPosition(V()).sub(chest)]; };
      render(b.at); b.to.updateMatrixWorld(true); const a0 = parts(b.to);
      render(b.at + (b.stop ?? 0) + L.answer * F); b.to.updateMatrixWorld(true); const a1 = parts(b.to); // (a hit-stop holds both bodies: the answer is asked for after it)
      const moved = Math.max(...a0.map((p, i) => p.distanceTo(a1[i]))), needs = b.stopped || b.kind === 'press' ? L.answerBy : L.answerHit;
      if (moved < needs) note('no-answer', b, b.to, moved, `${needs} m in ${L.answer} frames`, `struck by ${b.name ?? 'a blow'}, its head (against its hips) and hands (against its chest) have moved ${(moved * 100).toFixed(1)} cm ${L.answer} frames later (the references: an arm thrown up and the trunk bent back on the contact frame)`);
    }
  }
  if (fighters.length && from !== null && to !== null) {
    const last = new Map(), run = new Map();
    for (let t = from; t <= to + 1e-9; t += F) {
      render(t);
      for (const fig of fighters) {
        if (fig.visible === false || fig.userData?.gait?.lie) { last.delete(fig); run.set(fig, 0); continue; }
        fig.updateMatrixWorld(true);
        const now = [fig.handL, fig.handR, fig.head, fig.hips].map(o => o.getWorldPosition(V())), was = last.get(fig); last.set(fig, now);
        if (!was) continue;
        const moved = Math.max(...now.map((p, i) => p.distanceTo(was[i])));
        const n = moved < .004 ? (run.get(fig) ?? 0) + 1 : 0; run.set(fig, n);
        if (n === L.still + 1) note('still', { at: +t.toFixed(3) }, fig, n, `${L.still} frames`, 'hands, head and hips all under 0.4 cm a frame: a frozen fighter');
      }
    }
  }
  // (round 03) swords: true adds what swords do (auditSwords: point-cut, held-in-body, thrust-share, thrust-on-board, blade-throw, fights-on, hero-unhurt, late-dodge, and four that only report)
  if (swords) found.push(...auditSwords({ render, blows, fps, rules: typeof swords === 'object' ? swords : {} }));
  return found;
}
/**
 * The strike of a blow in the places of its point, frame by frame (P[i0]: the contact): the run of frames, back from
 * the contact, in which the point goes on the way it is going (under 90 degrees from the frame after) at a quarter of
 * the strike's top speed or more. A wind-up goes the other way or is slower, so it ends the run; a strike that takes 9
 * frames is 7 or more of them here.
 */
function strikeRun(P, i0) {
  const d = i => P[i].clone().sub(P[i - 1]), v = i => P[i].distanceTo(P[i - 1]); let top = 0; for (let i = Math.max(1, i0 - 5); i <= i0; i++) top = Math.max(top, v(i));
  if (!(top > 1e-4)) return [];
  let b = i0; while (b > 1 && v(b) < .25 * top && i0 - b < 2) b--;             // (the last frame of a strike that eases onto its mark)
  let a = b; while (a > 1 && v(a - 1) > .25 * top && d(a - 1).dot(d(a)) > 0) a--;
  return Array.from({ length: i0 - a + 1 }, (_, i) => a + i);
}
/** What a viewer could measure of one blow as played, for a delivery: { strike, wind, hold (frames), elbow, line (degrees, at the contact), elbowHeld, lineHeld (once the fist has stopped), tipSpeed (m/s) }. */
export function measureBlow({ render, at, by, kind = 'cut', side = null, fps = FPS }) {
  const F = 1 / fps, V = () => new T.Vector3(), k = side ?? (kind === 'bash' ? (handOf(by) === 'L' ? 'R' : 'L') : handOf(by));
  const pt = f => { render(at + f * F); by.updateMatrixWorld(true); return kind === 'bash' ? by['hand' + k].getWorldPosition(V()) : (by.props?.tip ?? by['hand' + k]).getWorldPosition(V()); };
  const Q = []; const P = []; for (let f = -16; f <= 20; f++) { P.push(pt(f)); Q.push(by['hand' + k].getWorldPosition(V())); }
  const v = P.map((p, i) => (i ? p.distanceTo(P[i - 1]) : 0)), i0 = 16, top = Math.max(...v.slice(i0 - 5, i0 + 1));
  const fast = strikeRun(P, i0);
  let wind = 0; for (let i = (fast[0] ?? i0) - 1; i > 0 && i >= (fast[0] ?? i0) - 12; i--) if (v[i] > .04 * top) wind++;
  let hold = 0; for (let i = i0 + 2; i < P.length && v[i] < .25 * top; i++) hold++;
  render(at); by.updateMatrixWorld(true); const m = A.armOf(by, k);
  render(at + (kind === 'cut' ? 6 : 3) * F); by.updateMatrixWorld(true); const h = A.armOf(by, k); // (once the fist has stopped: 3 frames into a hold, 2 after a cut's follow-through)
  let fistJump = 0; for (let i = 4; i <= i0; i++) fistJump = Math.max(fistJump, Q[i].distanceTo(Q[i - 1]));
  return { strike: fast.length ? fast.at(-1) - fast[0] + 1 : 0, wind, hold, fistJump: +fistJump.toFixed(2), elbow: +m.elbow.toFixed(1), line: m.line === undefined ? null : +m.line.toFixed(1), elbowHeld: +h.elbow.toFixed(1), lineHeld: h.line === undefined ? null : +h.line.toFixed(1), tipSpeed: +(top * fps).toFixed(1) };
}

// ====================================================================================================================
// Round 03 (2026-11-27): WHAT SWORDS DO. The user, on the first two sword tests: "it make sense if a strong hit on the
// shield with weapon knock the person fly away ..., but it doesn't make sense that a sword hit a person and still knock
// the person fly away. There is too many thrust in sword fight and many posture doesn't make sense ... If a thrust
// actually hit a person, the person should be down instead of keep fighting. Using a thrust to hit a shield also
// doesn't make sense. In a sword fight it is much more common to swing a sword and hit a shield or enemy's sword
// blocking the swing, rather than using thrust. The body movement of the sword fighters also lacks variety." And, of a
// great wound in the reference: "For a regular soldier, this person should be down and not fighting any more. Fighting
// can only continue if the figure is a hero in the story and is supposed to be especially strong".
// Two reference fights read at 30 fps (outputs/skill-tests/sword-fight/round-03/critic/REFERENCE-STUDY.md): 49 swings to
// 3 thrusts; 60% of blade blows meet a blade; no cut's POINT is on what it strikes; 4 of 4 men a blade reaches go down
// where they stand; only a kick and a tackle throw a man.
//   cuts by direction      kit.cuts.overhead / diagonal / diagonalBack / level / backhand / low / rising, kit.cut(plane, o):
//                          cineActing.swing() for this fighter (the trunk's turn, the step, the middle of the blade)
//   standCut               a pair stood for a cut: the MIDDLE of the blade on his body (lying 5 cm inside the face it
//                          enters by, the point beyond him), across his board, or on his blade (the parry solved onto it)
//   parryPose, PARRIES     a parry by kind: high, hanging, low, upright, rising: his blade put on the point where the cut's is
//   kit.out                the ways out of a bind that are written: throwOff / thrown, bearDown / borneDown
//   whatBlowDoes, goDown   the rule for what a blow does: a blade in a regular soldier's body is a collapse where he
//                          stands (cineActing.collapse); thrown only by a heavy blow on a board, a kick, a bash, a shove
//   measureCut, contact's `along` and `edge`, and the audit's new kinds (auditBlows)
// The older entry points (kit.blows.cut / rise / overhead, kit.takes.voided / thrust / cut, knockdown for a cut) are
// kept so that cineMelee.js still loads; they are the picture the user rejected: do not build on them (SWORD_FIGHT.md).

/** The parries, for a right-hander: the way his blade lies (from the fist to the point) in his own frame [right, up, forward], what his body does under the blow, and how far ahead of his mark the blades meet (m). Read off the references (REFERENCE-STUDY section 4). */
export const PARRIES = {
  high: { dir: [-1, .1, .12], body: { hips: [0, -.02, .1], lean: -.05, headPitch: .22 }, gap: .28, flat: [0, 0, 1] },        // the blade level over the head, the knees giving 20-40 degrees (HR 1:57.367, 2:01.367, 2:17.500)
  hanging: { dir: [-.32, -.92, .22], body: { hips: [0, -.02, .06], lean: .04, twist: .12 }, gap: .34, flat: [0, 0, 1] },     // the hilt by the head, the point down (HR 1:58.800)
  low: { dir: [-.92, -.22, .3], body: { hips: [0, 0, .16], lean: .16, headPitch: .12 }, gap: .5, flat: [0, 0, 1] },          // the blade level and low across the cut (HR 1:58.367)
  upright: { dir: [-.06, 1, .1], body: { hips: [0, -.02, .04], lean: -.03 }, gap: .5, flat: [1, 0, 0] },                     // the blade stood up in front of the face (HR 2:08.267, HS 1:04.600)
  rising: { dir: [-.6, .74, .3], body: { hips: [0, 0, .08], lean: .02, twist: .15 }, gap: .48, flat: [1, 0, 0] },            // the blade rising across the attack, carrying it up and past (HR 2:06.800, 2:18.067)
};
/**
 * A parry: parryPose(fig, kind, { point: [x, y, z] (world: where the cut's blade is to be met), mark: { x, z, yaw, y },
 * body (his stance: default the pose library's ready), hand, along = .5, flat }) -> the pose, with .miss (m his blade's
 * line passes from the point) and .short (m the fist could not reach) beside it. His blade is put ON the point by its
 * middle, lying the way the kind says; nobody types a wrist.
 */
export function parryPose(fig, kind, { point, mark, body = null, hand = null, along = .5, flat = null, give = 1 } = {}) {
  const P = PARRIES[kind]; if (!P) throw new Error(`parryPose: no parry "${kind}" (${Object.keys(PARRIES).join(', ')})`);
  const side = hand ?? handOf(fig), sg = side === 'L' ? -1 : 1, H = heightOf(fig), len = A.heldLength(fig), m = { y: 0, ...mark };
  const b0 = body ?? (side === 'L' ? A.mirrorPose(A.posesFor(fig).ready) : A.posesFor(fig).ready), g = P.body;
  const pose0 = A.addPose(b0, { ...g, hips: (g.hips ?? [0, 0, 0]).map(x => x * give), ...(g.twist ? { twist: g.twist * sg } : {}) });
  const dl = [P.dir[0] * sg, P.dir[1], P.dir[2]], n = Math.hypot(...dl), d = dl.map(x => x / n), c = Math.cos(m.yaw), s = Math.sin(m.yaw);
  // the point in his own frame, metres [right, up, forward]
  const rx = point[0] - m.x, rz = point[2] - m.z, loc = [rx * c - rz * s, point[1] - m.y, -(rx * s + rz * c)], fist = loc.map((x, i) => (x - d[i] * along * len) / H);
  const fl = flat ?? P.flat, r = A.reach(fig, pose0, { side, at: fist, blade: null });
  const pose = grip(fig, { ...pose0, ...r }, { side, blade: d, flat: [fl[0] * sg, fl[1], fl[2]] });
  show(fig, pose, m); const o = fig['hand' + side].getWorldPosition(new T.Vector3()), dw = heldDir(fig, side).clone(), P3 = new T.Vector3(...point), miss = P3.clone().sub(o).cross(dw).length();
  return Object.defineProperties(pose, { miss: { value: +miss.toFixed(3), enumerable: false }, short: { value: r.short, enumerable: false } });
}
/**
 * A pair stood for a CUT: standCut(attacker, cut, target, { on: 'body' | 'board' | 'blade', taking, parry, pose, bite,
 * stay, mark, line, ground, show, at, span }) -> { attacker: { x, z, yaw, turn }, target: { x, z, yaw, turn }, apart,
 * depth, part, along, span, point, lands, taking? }.
 *   cut     a swing (kit.cuts.*, cineActing.swing()): its hit is the attacker's pose on the contact frame (pose: the
 *           phrase's own pose there, when the film has one)
 *   on      'body'   the middle of the blade (span: 0.3-0.7 of its length) lies `bite` (5 cm) inside the face of his
 *                    head, chest or hips that the edge enters by, the point beyond him: the pair is brought to the
 *                    distance at which the blade's middle is level with the middle of that part, and the one who is
 *                    stood is moved across the line until the edge has bitten; a CLOSE cut (cut.close) lies across
 *                    him and is brought in along the line, the attacker `beside` it (m, on his sword side) for a
 *                    cut made in passing. (standFor brings a point in from afar:
 *                    right for a thrust, and for a cut it stood the POINT in him: the picture of a thrust.)
 *           'board'  the middle of the blade `bite` (1.5 cm) past the outer face of the board on his arm, inside its
 *                    outline (a close cut laid across it; a blow from above onto a board held up to it)
 *           'blade'  on his blade: the pair is stood so that the cut's middle is `gap` ahead of his mark (PARRIES), and
 *                    his parry (`parry`: a kind of PARRIES) is solved onto that point (parryAlong: where on HIS blade, 0.5;
 *                    0.3 takes it on the forte, the fist nearer his head); the result's `taking` is his pose
 *   turn    each one's yaw as an offset from facing the other's mark: for a markPath with `face`
 * lands: false when the edge never bites or the parry cannot reach (the result says how far off: depth, taking.miss).
 */
export function standCut(attacker, cut, target, { on = 'body', taking = null, parry = 'high', pose = null, bite = null, stay = 'target', mark = { x: 0, z: 0 }, line = [1, 0], ground = 0, parts = null, board = null, show: place = show, at = 0, span = [.3, .7], gap = null, body = null, entry = null, parryAlong = .5, beside = 0 } = {}) {
  const poseA = pose ?? cut?.hit ?? cut, n = Math.hypot(line[0], line[1]) || 1, lx = line[0] / n, lz = line[1] / n, px = -lz, pz = lx;
  const bare = p => { const { x, z, yaw, y, ...rest } = p; return rest; };
  if (on === 'board') {
    // LAID ON IT. The pair keeps the line (each faces along it; standFor turns both to face the other's mark, which undoes any move across the line).
    // (1) the turn of the attacker about his own mark at which his blade lies in the board's own plane; (2) how far across the line the one who is
    // stood goes for the blade's middle to be over the board's middle; (3) brought in along the line until the middle third is `bite` past the face.
    const sA0 = stay === 'attacker', poseB0 = taking ?? A.posesFor(target).ready, yA = facing(lx, lz), yB = facing(-lx, -lz), want = bite ?? .015;
    const at2 = (D, o, th) => { const a = sA0 ? { x: mark.x, z: mark.z } : { x: mark.x - lx * D + px * o, z: mark.z - lz * D + pz * o }, b = sA0 ? { x: mark.x + lx * D + px * o, z: mark.z + lz * D + pz * o } : { x: mark.x, z: mark.z };
      return { a: { ...a, yaw: yA + th, y: ground }, b: { ...b, yaw: yB, y: ground } }; };
    const put2 = m => { place(attacker, bare(poseA), m.a, at); place(target, bare(poseB0), m.b, at); attacker.updateMatrixWorld(true); target.updateMatrixWorld(true); };
    const sh = target.props.shield, B = boardOf(sh, board), w0 = attacker.props.weapon, tipY = attacker.props.tip.position.y, V3 = () => new T.Vector3();
    let th = 0, o = 0, m = at2(3, 0, 0); put2(m);
    for (let pass = 0; pass < 2; pass++) { // (the turn moves the blade across the line, and the move across does not change the turn: twice is enough)
      const nb = V3().set(0, -1, 0).applyQuaternion(sh.getWorldQuaternion(new T.Quaternion())).normalize(), bd = w0.localToWorld(V3().set(0, tipY, 0)).sub(w0.localToWorld(V3())).normalize();
      // the blade as it is now is the blade of turn `th`: the further turn d with (R(d) bd) . nb = 0
      const Aq = bd.x * nb.x + bd.z * nb.z, Bq = bd.z * nb.x - bd.x * nb.z, Rq = Math.hypot(Aq, Bq), rhs = -bd.y * nb.y;
      if (Rq > 1e-4 && Math.abs(rhs) <= Rq) { const base = Math.atan2(Bq, Aq), d = Math.acos(clamp(rhs / Rq, -1, 1)), c1 = wrap(base + d), c2 = wrap(base - d), dth = Math.abs(c1) < Math.abs(c2) ? c1 : c2; if (Math.abs(th + dth) < .7) th += dth; }
      m = at2(3, o, th); put2(m);
      const q = sh.worldToLocal(w0.localToWorld(V3().set(0, tipY * (span[0] + span[1]) / 2, 0))), ex = V3().set(1, 0, 0).applyQuaternion(sh.getWorldQuaternion(new T.Quaternion())), k = ex.x * px + ex.z * pz;
      if (Math.abs(k) > .2) o = clamp(o + (sA0 ? 1 : -1) * q.x / k, -.9, .9);
      m = at2(3, o, th); put2(m);
    }
    const opts = { on: 'board', board, from: span[0], upto: span[1] }, g = D => { put2(at2(D, o, th)); return contact(attacker, target, opts).depth; };
    let hi = 4, lo = null; for (let D = 4; D >= .3; D -= .05) { if (g(D) >= want) { lo = D; break; } hi = D; }
    if (lo === null) { // it never lies on it: as standFor stands it (brought in, the attacker turned to the middle of the turns at which it lands)
      const st = standFor(attacker, poseA, target, { on: 'board', bite, taking, stay, mark, line, ground, board, show: place, at, span });
      return { ...st, along: null, span: null, laid: false, attacker: { ...st.attacker, turn: st.turn }, target: { ...st.target, turn: 0 } };
    }
    for (let i = 0; i < 16; i++) { const md = (lo + hi) / 2; if (g(md) >= want) lo = md; else hi = md; }
    m = at2(lo, o, th); put2(m); const c = contact(attacker, target, { on: 'board', board }), cs = contact(attacker, target, opts); // (the whole blade, and its middle third)
    const fa = facing(m.b.x - m.a.x, m.b.z - m.a.z), fb = facing(m.a.x - m.b.x, m.a.z - m.b.z);
    return { attacker: { ...m.a, turn: wrap(m.a.yaw - fa) }, target: { ...m.b, turn: wrap(m.b.yaw - fb) }, apart: Math.hypot(m.b.x - m.a.x, m.b.z - m.a.z), turn: th, off: o, depth: cs.depth, deepest: c.depth, part: 'board', along: c.along, span: c.span, point: cs.point?.toArray() ?? null, laid: true, lands: cs.depth - want < .02 && cs.depth >= want - 1e-3 };
  }
  const yawA = facing(lx, lz), yawB = facing(-lx, -lz), hand = handOf(attacker), len = A.heldLength(attacker);
  const fixed = { x: mark.x, z: mark.z }, sA = stay === 'attacker';
  const marks = (D, o) => { // the two marks, D apart along the line, the one who is stood `o` across it
    const a = sA ? { ...fixed } : { x: mark.x - lx * D + px * o, z: mark.z - lz * D + pz * o }, b = sA ? { x: mark.x + lx * D + px * o, z: mark.z + lz * D + pz * o } : { ...fixed };
    return { a: { ...a, yaw: yawA, y: ground }, b: { ...b, yaw: yawB, y: ground } };
  };
  const done = (m, extra) => { const fa = facing(m.b.x - m.a.x, m.b.z - m.a.z), fb = facing(m.a.x - m.b.x, m.a.z - m.b.z); return { attacker: { ...m.a, turn: wrap(m.a.yaw - fa) }, target: { ...m.b, turn: wrap(m.b.yaw - fb) }, apart: Math.hypot(m.b.x - m.a.x, m.b.z - m.a.z), ...extra }; };
  // where the middle of the blade is from the attacker's own mark, along the line and across it
  const m0 = marks(3, 0); place(attacker, bare(poseA), m0.a, at); attacker.updateMatrixWorld(true);
  const w = attacker.props.weapon, mid = w.localToWorld(new T.Vector3(0, attacker.props.tip.position.y * (span[0] + span[1]) / 2, 0));
  const fM = (mid.x - m0.a.x) * lx + (mid.z - m0.a.z) * lz, rM = (mid.x - m0.a.x) * px + (mid.z - m0.a.z) * pz;
  if (on === 'blade') { // his parry is solved onto the point where the cut's middle is
    const P = PARRIES[parry]; if (!P) throw new Error(`standCut: no parry "${parry}"`);
    let best = null;
    for (const g of gap !== null ? [gap] : [P.gap, P.gap - .1, P.gap + .1, P.gap - .2, P.gap + .2]) {
      const D = fM + g, m = marks(D, 0); place(attacker, bare(poseA), m.a, at); attacker.updateMatrixWorld(true);
      const pt = w.localToWorld(new T.Vector3(0, attacker.props.tip.position.y * (span[0] + span[1]) / 2, 0));
      const tk = parryPose(target, parry, { point: pt.toArray(), mark: m.b, body, along: parryAlong });
      if (!best || tk.miss < best.tk.miss) best = { m, tk, pt, g }; if (tk.miss < .03) break;
    }
    place(target, bare(best.tk), best.m.b, at); target.updateMatrixWorld(true); place(attacker, bare(poseA), best.m.a, at); attacker.updateMatrixWorld(true);
    const c = contact(attacker, target, { on: 'blade', from: span[0], upto: span[1] });
    return done(best.m, { depth: c.depth, part: 'blade', along: c.along, other: c.other, point: best.pt.toArray(), taking: best.tk, gap: best.g, lands: best.tk.miss < .06 && c.depth > -.06 });
  }
  if (cut?.close) { // a close cut lies ACROSS him: both keep the line (nobody is turned), the attacker `beside` it by that much on his sword side, and the pair is brought together along it until the middle third has bitten
    const poseB = taking ?? A.posesFor(target).ready, want = bite ?? .05, sg = hand === 'L' ? -1 : 1, rA = { x: Math.cos(yawA), z: -Math.sin(yawA) }, o = beside * sg * (rA.x * px + rA.z * pz) * (sA ? -1 : 1);
    const opts = { on: 'body', parts: parts ?? ['chest', 'hips'], hands: false, from: span[0], upto: span[1] }, g = D => { const m = marks(D, o); place(attacker, bare(poseA), m.a, at); place(target, bare(poseB), m.b, at); attacker.updateMatrixWorld(true); target.updateMatrixWorld(true); return contact(attacker, target, opts); };
    let hi = 4, lo = null; for (let D = 4; D >= .3; D -= .05) { if (g(D).depth >= want) { lo = D; break; } hi = D; }
    if (lo === null) { const m = marks(1.2, o), c = g(1.2); return done(m, { depth: c.depth, part: c.part, along: c.along, span: c.span, point: c.point?.toArray() ?? null, lands: false }); }
    for (let i = 0; i < 16; i++) { const md = (lo + hi) / 2; if (g(md).depth >= want) lo = md; else hi = md; }
    const c = g(lo); return done(marks(lo, o), { depth: c.depth, part: c.part, along: c.along, span: c.span, point: c.point.toArray(), off: o, lands: c.depth - want < .03 });
  }
  // a body: which part the blade's middle is level with, and where that part's middle is from his own mark
  const poseB = taking ?? A.posesFor(target).ready; place(target, bare(poseB), m0.b, at); target.updateMatrixWorld(true);
  const boxes = bodyBoxes(target).filter(b => !parts || parts.includes(b.name)).map(b => { const c = b.part.localToWorld(new T.Vector3(0, b.cy, 0)), k = b.part.getWorldScale(new T.Vector3()).x; return { ...b, c, lo: c.y - b.half[1] * k, hi: c.y + b.half[1] * k }; });
  const part = boxes.find(b => mid.y >= b.lo && mid.y <= b.hi) ?? boxes.reduce((a, b) => (Math.abs(b.c.y - mid.y) < Math.abs(a.c.y - mid.y) ? b : a));
  const fT = (m0.b.x - part.c.x) * lx + (m0.b.z - part.c.z) * lz, rT = (part.c.x - m0.b.x) * px + (part.c.z - m0.b.z) * pz;
  const D = fM + fT, opts = { on: 'body', parts: [part.name], hands: false, from: span[0], upto: span[1] };
  // the side the edge comes from: the swing's own (a forehand comes from the sword side), or `entry` (1: from the attacker's right)
  const dxp = cut?.plane ? (A.SWING_PLANES[cut.plane]?.d[0] ?? 0) : 0, es = entry ?? ((dxp > .2 ? -1 : 1) * (hand === 'L' ? -1 : 1));
  // across the line: the attacker's right is -p for a pair on this line (p is the line turned a quarter to its left seen from above with z down the page)
  const rightA = { x: Math.cos(yawA), z: -Math.sin(yawA) }, rs = Math.sign(rightA.x * px + rightA.z * pz) || 1;
  // `o` moves the one who is stood across the line. o0: the blade's middle through the middle of the part (deep inside); from the entry side it comes in until it has bitten `want`
  const want = bite ?? .05, centre = sA ? (rM - rT) : -(rM - rT), away = (sA ? -1 : 1) * es * rs; // the way the stood one goes for the blade to be further out on its entry side
  const g = o => { const m = marks(D, o); place(attacker, bare(poseA), m.a, at); place(target, bare(poseB), m.b, at); attacker.updateMatrixWorld(true); target.updateMatrixWorld(true); return contact(attacker, target, opts); };
  let hi = centre + away * .9, lo = null; for (let k = 0; k <= 36; k++) { const o = centre + away * (.9 - k * .025); if (g(o).depth >= want) { lo = o; break; } hi = o; }
  if (lo === null) { const m = marks(D, centre), c = g(centre); return done(m, { depth: c.depth, part: c.part, along: c.along, span: c.span, point: c.point?.toArray() ?? null, lands: false }); }
  for (let i = 0; i < 14; i++) { const md = (lo + hi) / 2; if (g(md).depth >= want) lo = md; else hi = md; }
  const c = g(lo), m = marks(D, lo);
  return done(m, { depth: c.depth, part: c.part, along: c.along, span: c.span, point: c.point.toArray(), off: lo, lands: c.depth - want < .03 });
}

/** The ways a man goes down where he stands (cineActing.collapse's kinds) that a blade in the body may ask for. */
export const DOWN_KINDS = ['fold', 'knees', 'side', 'topple', 'back'];
/**
 * WHAT A BLOW DOES (the user's rules of 2026-11-27, made exact in the round's review, section 2.1):
 * whatBlowDoes({ kind: 'cut' | 'thrust' | 'kick' | 'bash' | 'shove' | 'tackle', on: 'body' | 'blade' | 'board' | 'air',
 * weight: 1 | 2 | 3, hero }) -> { take, thrown, fightsOn, ... }.
 *   a blade in a REGULAR SOLDIER'S body   take: 'collapse' (one of DOWN_KINDS), where he stands, never in the air, and he
 *                                         does not strike or parry again: thrown false, fightsOn false
 *   ... in a HERO'S (hero: true, or fig.userData.hero: the story has set him up as especially strong)   take:
 *                                         'wounded': shown hurt for 20 frames at least (cineActing.wounded), then he fights on
 *   a cut on a blade or a haft            take: 'parried': stopped, slid into a bind or carried past; a heavy one (weight 3) on
 *                                         a raised guard may put him on his back where he stood ('guard'); nobody thrown
 *   a cut on a board                      take: 'driven' 0.3-0.5 m; a HEAVY one (weight 3: from a leap, an axe) may knock him
 *                                         over where he stands or THROW him 1-2 body heights
 *   a thrust at a board                   refused: it throws. A thrust is rare (the references: 3 in 52 blade blows) and is
 *                                         made at a body or met by a blade
 *   a kick, a bash, a shove, a tackle     take: 'thrown' or 'driven': these are what throw a man (1-2 body heights)
 */
export function whatBlowDoes({ kind, on = 'body', weight = 2, hero = false } = {}) {
  const blade = kind === 'cut' || kind === 'thrust' || kind === 'press' || kind === 'chop';
  if (kind === 'thrust' && on === 'board') throw new Error('cineSwordFight: a thrust is never made at a board (the user, 2026-11-27: "Using a thrust to hit a shield also doesn\'t make sense"): cut across it, bash it aside or go round it');
  if (blade && on === 'body') return hero ? { take: 'wounded', thrown: false, fightsOn: true, hurt: 20 } : { take: 'collapse', kinds: DOWN_KINDS, thrown: false, fightsOn: false };
  if (blade && on === 'board') return weight >= 3 ? { take: 'guard', also: ['thrown', 'driven'], thrown: true, fightsOn: true, far: [1, 2], drive: [.3, .5] } : { take: 'driven', thrown: false, fightsOn: true, drive: [.3, .5] };
  if (blade && on === 'blade') return weight >= 3 ? { take: 'parried', also: ['guard'], thrown: false, fightsOn: true } : { take: 'parried', thrown: false, fightsOn: true };
  if (blade && on === 'air') return { take: 'dodged', thrown: false, fightsOn: true };
  if (['kick', 'bash', 'shove', 'tackle'].includes(kind)) return { take: 'thrown', also: ['driven'], thrown: true, fightsOn: true, far: [1, 2] };
  throw new Error(`cineSwordFight.whatBlowDoes: no rule for a "${kind}" on "${on}"`);
}
/**
 * A man a blade has reached: goDown(fig, blow: { kind, on, weight }, { kind: 'fold' | 'knees' | 'side' | 'back', hero,
 * ...cineActing.collapse's options (at, from, mark, dir, ground) }) -> t => pose with its own place. It is
 * cineActing.collapse, after the rule has been asked: a blow that does not put a man down (a parried cut, a bash) or a
 * hero (who is wounded() instead) is refused, and so is a kind that is not a way of going down where he stands.
 */
export function goDown(fig, blow, { kind = 'fold', hero = null, ...o } = {}) {
  const rule = whatBlowDoes({ ...blow, hero: hero ?? !!fig?.userData?.hero });
  if (rule.take !== 'collapse') throw new Error(`cineSwordFight.goDown: a ${blow.kind} on ${blow.on ?? 'body'}${hero ?? fig?.userData?.hero ? ' of a hero' : ''} does not put a man down (it is "${rule.take}")`);
  if (!rule.kinds.includes(kind)) throw new Error(`cineSwordFight.goDown: "${kind}" is not a way of going down where he stands (${rule.kinds.join(', ')})`);
  return A.collapse(fig, { kind, ...o });
}
/** A thrown body, after the rule has been asked: throwDown(fig, blow, knockdown's options). A blade in a body never throws (it throws an Error instead). */
export function throwDown(fig, blow, o = {}) {
  const rule = whatBlowDoes({ ...blow, hero: !!fig?.userData?.hero });
  if (!rule.thrown) throw new Error(`cineSwordFight.throwDown: a ${blow.kind} on ${blow.on ?? 'body'} (weight ${blow.weight ?? 2}) never throws a man: only a heavy blow on a board, a kick, a bash, a shove or a tackle (the user, 2026-11-27)`);
  const H = heightOf(fig), dist = clamp(o.dist ?? 1.4 * H, rule.far[0] * H * .5, rule.far[1] * H);
  return knockdown(fig, { air: 6, ...o, dist });
}

/**
 * What a cut is, measured as it is played: measureCut({ render, at, by, to, on, stop, fps }) -> { along, span, depth,
 * part, edge, sweep, through }.
 *   along    where on the blade it meets what it strikes, 0 the fist, 1 the point (a cut: 0.3-0.7; a thrust: over 0.9)
 *   edge     degrees between the way the meeting place of the blade travels in the last quarter of a frame and the
 *            blade's own length (a cut arrives edge-first: 60-90; a thrust point-first: under 15)
 *   sweep    degrees the blade turns in the two frames before the contact (the references: 45-150)
 *   through  degrees it has turned on 4 frames after (a cut on a body: 90-180; `stop`: the blow's hit-stop, s)
 */
export function measureCut({ render, at, by, to = null, on = 'body', stop = 0, fps = FPS } = {}) {
  const F = 1 / fps, V3 = () => new T.Vector3(), seg = () => { by.updateMatrixWorld(true); const w = by.props.weapon; return [w.localToWorld(V3()), w.localToWorld(V3().set(0, by.props.tip.position.y, 0))]; }, dir = s => s[1].clone().sub(s[0]).normalize();
  render(at - 2 * F); const b2 = seg(); render(at - F / 4); const bq = seg(); render(at + stop + 4 * F); const b4 = seg(); render(at); const b0 = seg();
  let c = null; if (to && on !== 'air' && !(on === 'board' && !to.props?.shield) && !(on === 'blade' && !to.props?.weapon)) { to.updateMatrixWorld(true); c = contact(by, to, on === 'body' ? { hands: false } : { on }); }
  const u = c?.along ?? .5, p0 = b0[0].clone().lerp(b0[1], u), pq = bq[0].clone().lerp(bq[1], u), tr = p0.sub(pq), e = tr.length() > 1e-5 ? tr.angleTo(dir(b0)) / D2R : 0;
  return { along: c?.along ?? null, span: c?.span ?? null, depth: c?.depth ?? null, part: c?.part ?? null, edge: +Math.min(e, 180 - e).toFixed(1), sweep: +(dir(b2).angleTo(dir(b0)) / D2R).toFixed(1), through: +(dir(b0).angleTo(dir(b4)) / D2R).toFixed(1) };
}
/** The audit's limits for what swords do (round 03), each with the references' number (the review, section 2.2). */
export const SWORD_RULES = {
  along: .7,          // a cut meets no further out than this share of the blade (the references: 0.25-0.7; the old kit: 0.85-1)
  edge: 60,           // degrees a cut's blade travels off its own length on the contact frame, at least (0 of 10 reference cuts arrive point-on)
  sweep: 45,          // degrees it has swept in the two frames before, at least (45-150)
  through: 90,        // degrees a cut on a body has gone on 4 frames later, at least (c04, c05, c12: 90-180)
  thrustShare: .15,   // thrusts as a share of blade blows, at most (the references: 6%)
  air: 0,             // frames a body may be in the air in the 30 after a blade reached it (0 of 6)
  hurt: 20,           // frames a hero is shown hurt before he fights on (HS 1:10.600-1:11.167)
  bladeShare: .4,     // (reported) the share of swings that meet a blade, a haft or a board, at least (57-60%)
  exchange: 16,       // (reported) frames from contact to contact inside an exchange, the median, at most (4-16)
  dodgeRun: 6,        // (reported) blade blows in a row with no dodge among them (9 dodges in 52)
  shapeHead: .06, shapeTurn: 20, shapeTravel: 30, shapeWithin: 3, // (reported) two contacts by one man within 3 s with the head within 0.06 of his height, the trunk within 20 degrees and the blade's travel within 30
};
/**
 * The audit of what swords do: auditSwords({ render, blows, fps, rules }) -> findings, called by auditBlows (which adds
 * them to its own). A blow says what it is and what it meets: { at, by, to, kind: 'cut' | 'thrust' | 'bash' | 'kick',
 * on: 'body' | 'blade' | 'board' | 'air' (default: from the older flags: unfelt -> air, stopped -> blade, 'press' ->
 * board), weight, close (a close cut: its elbow is bent by the rule), dodge: { who } (the man who gets out of its way),
 * hero, hurt (frames a struck hero is shown hurt), old (true: a blow of the older kit, left out of the cut's own rules) }.
 *   point-cut        a cut that meets past 0.7 of its blade, or travels under 60 degrees off its own length on the
 *                    contact frame, or swept under 45 degrees in the two frames before: the picture of a thrust
 *   held-in-body     a cut on a body that has not gone on 90 degrees 4 frames later
 *   thrust-share     more than 15% of the blade blows are thrusts
 *   thrust-on-board  a thrust at a board
 *   blade-throw      a body in the air within 30 frames of a blade reaching it
 *   fights-on        a regular soldier who strikes, parries or blocks after a blade reached his body
 *   hero-unhurt      a hero a blade reached who is not shown hurt for 20 frames
 *   late-dodge       a dodge whose first move is after the first frame of the strike it avoids
 *   no-contact       a cut said to be on a blade whose blade is more than 8 cm from his on the contact frame
 * and four that only REPORT (report: true; they do not make a film unclean): blade-share, slow-exchange, no-dodge,
 * same-shape. Each finding: { kind, who, at, name, value, limit, why }.
 */
export function auditSwords({ render, blows = [], fps = FPS, rules = {} } = {}) {
  const L = { ...SWORD_RULES, ...rules }, F = 1 / fps, found = [], V3 = () => new T.Vector3();
  const note = (kind, b, who, value, limit, why, report = false) => found.push({ kind, who: who?.name ?? String(who ?? ''), at: b?.at ?? null, name: b?.name ?? null, value: typeof value === 'number' ? +value.toFixed(2) : value, limit, why, ...(report ? { report: true } : {}) });
  const onOf = b => b.on ?? (b.unfelt ? 'air' : b.stopped ? 'blade' : b.kind === 'press' ? 'board' : 'body');
  const isCut = b => b.kind === 'cut' || b.kind === 'press', isBlade = b => isCut(b) || b.kind === 'thrust', list = [...blows].sort((a, b) => a.at - b.at), shapes = [];
  for (const b of list) {
    const fig = b.by; if (!fig?.props?.weapon || !isBlade(b)) continue; const on = onOf(b);
    if (b.kind === 'thrust' && on === 'board') note('thrust-on-board', b, fig, 1, 0, `${b.name ?? 'a thrust'} is made at a board: a thrust at a shield makes no sense (cut across it, bash it, go round it)`);
    const m = measureCut({ render, at: b.at, by: fig, to: b.to, on, stop: b.stop ?? 0, fps });
    if (isCut(b) && !b.old) {
      if (on !== 'air' && m.along !== null && m.along > L.along + .005) note('point-cut', b, fig, m.along, `${L.along} of the blade`, `${b.name ?? 'the cut'} meets ${on === 'body' ? 'him' : 'the ' + on} at ${m.along.toFixed(2)} of its blade: the point, not the middle (the references: 0.25-0.7)`);
      else if (m.edge < L.edge) note('point-cut', b, fig, m.edge, `${L.edge} degrees`, `${b.name ?? 'the cut'} arrives travelling ${m.edge.toFixed(0)} degrees off the blade's own length: point-first (a cut: 60-90)`);
      else if (m.sweep < L.sweep) note('point-cut', b, fig, m.sweep, `${L.sweep} degrees`, `${b.name ?? 'the cut'} sweeps ${m.sweep.toFixed(0)} degrees in the two frames before it lands (the references: 45-150)`);
      if (on === 'body' && m.through < L.through) note('held-in-body', b, fig, m.through, `${L.through} degrees in 4 frames`, `${b.name ?? 'the cut'} has gone on ${m.through.toFixed(0)} degrees 4 frames after it reached him: a cut goes through (the references: 90-180), it is not held in him`);
      if (on === 'blade' && b.to?.props?.weapon) { render(b.at); fig.updateMatrixWorld(true); b.to.updateMatrixWorld(true); const c = contact(fig, b.to, { on: 'blade' }); if (c.depth < -.08) note('no-contact', b, fig, -c.depth, '0.08 m', `${b.name ?? 'the cut'} is ${(-c.depth * 100).toFixed(0)} cm from the blade that is said to stop it`); }
      render(b.at); fig.updateMatrixWorld(true); const q = measureShape(fig, render, b.at, F); shapes.push({ b, fig, ...q });
    }
    if (on === 'body' && b.to) {
      const hero = !!(b.hero ?? b.to.userData?.hero); let air = 0;
      for (let f = 1; f <= 30; f++) { render(b.at + (b.stop ?? 0) + f * F); if (b.to.userData?.airborne) air++; }
      if (air > L.air) note('blade-throw', b, b.to, air, `${L.air} frames`, `${b.to.name ?? 'he'} is in the air for ${air} of the 30 frames after ${b.name ?? 'a blade'} reached him: a blade never throws a man (0 of 6 in the references); he goes down where he stands`);
      if (!hero) { const later = list.find(o => o.at > b.at + 1e-6 && (o.by === b.to || (o.to === b.to && ['blade', 'board'].includes(onOf(o))))); if (later) note('fights-on', later, b.to, +(later.at - b.at).toFixed(2), 'never', `${b.to.name ?? 'he'} ${later.by === b.to ? 'strikes' : 'parries'} (${later.name ?? 'a blow'}) ${(later.at - b.at).toFixed(1)} s after ${b.name ?? 'a blade'} reached his body: a regular soldier is down and does not fight on (only a hero does)`); }
      else if (!((b.hurt ?? 0) >= L.hurt)) note('hero-unhurt', b, b.to, b.hurt ?? 0, `${L.hurt} frames`, `${b.to.name ?? 'the hero'} is struck by ${b.name ?? 'a blade'} and is not shown hurt for ${L.hurt} frames before he fights on`);
    }
    if (b.dodge?.who) { // the dodger's first move against the strike's first frame
      const who = b.dodge.who, strike = b.strike ?? 3, P = []; for (let f = -14; f <= 0; f++) { render(b.at + f * F); who.updateMatrixWorld(true); P.push([who.head.getWorldPosition(V3()), who.hips.getWorldPosition(V3())]); }
      let first = null; for (let i = 1; i < P.length && first === null; i++) if (Math.max(P[i][0].distanceTo(P[i - 1][0]), P[i][1].distanceTo(P[i - 1][1])) > (b.dodge.moved ?? .02)) first = i - 14;
      if (first === null || first > -strike + 1) note('late-dodge', b, who, first ?? 1, `frame ${-strike + 1}`, `${who.name ?? 'he'} first moves ${first === null ? 'after the contact' : `${first} frames from the contact`} of ${b.name ?? 'the blow'}; its strike starts at ${-strike}: a dodge starts on or before the strike's first frame (all nine in the references)`);
    }
  }
  const bladeBlows = list.filter(isBlade), thrusts = bladeBlows.filter(b => b.kind === 'thrust'), swings = list.filter(isCut), met = swings.filter(b => ['blade', 'board'].includes(onOf(b)));
  if (bladeBlows.length >= 4 && thrusts.length / bladeBlows.length > L.thrustShare) note('thrust-share', thrusts[0], thrusts[0].by, thrusts.length / bladeBlows.length, `${L.thrustShare * 100}%`, `${thrusts.length} of ${bladeBlows.length} blade blows are thrusts (${Math.round(100 * thrusts.length / bladeBlows.length)}%; the references: 6%): a sword fight is swings`);
  if (swings.length >= 4 && met.length / swings.length < L.bladeShare) note('blade-share', swings[0], swings[0].by, met.length / swings.length, `${L.bladeShare * 100}%`, `${met.length} of ${swings.length} swings meet a blade or a board (${Math.round(100 * met.length / swings.length)}%; the references: 57-60%)`, true);
  const gaps = []; for (let i = 1; i < list.length; i++) { const g = (list[i].at - list[i - 1].at) * fps; if (g < fps) gaps.push(g); }
  if (gaps.length >= 3) { const s = [...gaps].sort((a, b) => a - b), med = s[Math.floor(s.length / 2)]; if (med > L.exchange) note('slow-exchange', list[0], list[0].by, med, `${L.exchange} frames`, `inside the exchanges the median from contact to contact is ${med.toFixed(0)} frames (the references: 4-16)`, true); }
  for (let i = 0; i + L.dodgeRun <= bladeBlows.length; i++) if (!bladeBlows.slice(i, i + L.dodgeRun).some(b => b.dodge)) { note('no-dodge', bladeBlows[i], bladeBlows[i].by, L.dodgeRun, `1 in ${L.dodgeRun}`, `${L.dodgeRun} blade blows in a row from ${bladeBlows[i].name ?? bladeBlows[i].at} with no dodge among them (the references: 9 dodges in 52 blade blows)`, true); break; }
  for (let i = 0; i < shapes.length; i++) for (let j = i + 1; j < shapes.length; j++) { const a = shapes[i], c = shapes[j]; if (a.fig !== c.fig || c.b.at - a.b.at > L.shapeWithin) continue;
    if (Math.abs(a.head - c.head) < L.shapeHead && Math.abs(a.turn - c.turn) < L.shapeTurn && a.travel.angleTo(c.travel) / D2R < L.shapeTravel) note('same-shape', c.b, c.fig, +(c.b.at - a.b.at).toFixed(2), `${L.shapeWithin} s`, `${c.b.name ?? 'a cut'} has the shape of ${a.b.name ?? 'the one before'} ${(c.b.at - a.b.at).toFixed(1)} s earlier (the head within ${L.shapeHead} of his height, the trunk within ${L.shapeTurn} degrees, the blade travelling the same way): no two neighbouring actions of one figure share a shape`, true); }
  return found;
}
/** The shape of an attacker on a contact frame: how high his head is (a share of his height), how far his trunk is turned (degrees), and the way the middle of his blade travels, in his own frame. */
function measureShape(fig, render, at, F) {
  const V3 = () => new T.Vector3(), mid = () => { fig.updateMatrixWorld(true); const w = fig.props.weapon; return w.localToWorld(V3().set(0, fig.props.tip.position.y / 2, 0)); };
  render(at - F / 2); const a = mid(); render(at); const b = mid(), inv = fig.getWorldQuaternion(new T.Quaternion()).invert(), tr = b.clone().sub(a); if (tr.lengthSq() < 1e-10) tr.set(0, 0, 1); tr.normalize().applyQuaternion(inv);
  return { head: (fig.head.getWorldPosition(V3()).y - fig.getWorldPosition(V3()).y) / heightOf(fig), turn: fig.torso.rotation.y / D2R, travel: tr };
}
