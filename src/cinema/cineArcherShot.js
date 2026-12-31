// The archer's shot (film/guides/CAMERA_SHOTS.md, section 17): the lens goes in on the archer and the bow as the archer
// pulls, the release is seen at full speed and then again in slow motion from a wide, the lens pulls out to show where
// the arrow is going, and the arrow arrives at what it was shot at, on screen. The reference is shot 35 of
// outputs/references/pillager-invasion (55.23-57.47 s): its numbers are the defaults (the table in the guide).
//   archerShotTimes({ at, distance, speed })   the sequence's film times and its clock's keys: pure numbers, for a story's cut list
//   arrowFlight({ from, to, time | speed })    a real arc under gravity, nose along its path, landing on its cue
//   makeArrow() / createArrowTrail(scene)      an arrow, and sparks left in the air where it has been (the slow motion's trail)
//   drawAndLoose(fig, { rig, pose, base, target, release })   the body and the bow: raise, draw, anchor, release, follow-through,
//                                              the string to the hand, the arrow on the string until the release and then in flight
//   archerShot({ archer, target, at, ... })    the whole sequence from an archer, a target and a start time: three shots with
//                                              their cameras, the scene's clock (slow motion), the body's director, the impact
//                                              for impactCam and hitStop, and what check-film-camera.mjs reads
// Everything is a pure function of the film clock t, like the rest of the director.
import * as T from 'three';
import { frameFor, subjectPoints, toScreen, pushIn, timeRamp, LETTERBOX } from './cineShots.js';
import { solveBow, bowHandsPose, aimBowRig } from './cineBow.js';

const D2R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const vec = p => (p?.isVector3 ? p.clone() : p?.isObject3D ? p.getWorldPosition(new T.Vector3()) : V3(p[0], p[1], p[2]));
const area = (r0, r1, len) => (Math.abs(r1 - r0) < 1e-12 ? r0 * len : len * (r1 - r0) / Math.log(r1 / r0)); // scene seconds in `len` film seconds of a ramp r0 -> r1

/**
 * The film times of an archer's shot, from numbers alone (a story's cut list is made before any figure exists):
 * archerShotTimes({ at, distance, speed, ... }) -> { at, drawAt, anchor, release, cut, slowEnd, wideAt, hit, cutToHit, end,
 * flight (seconds of real flight), keys (the scene clock's, for timeRamp), shots: [{ id, at, frames }] }.
 * Three shots: `draw` (the close-up: the lens goes in while he pulls; `hold` frames at full draw; the release; `after`
 * frames more), `loose` (the wide: the scene taken back to the release and run at `rate` for `slow` frames, then the
 * lens pulls out over `pull` frames while the scene comes up to `wideRate`, then up to full speed as the arrow closes),
 * `hit` (cut `cutBefore` frames before the arrow arrives, on what it was shot at; `stay` frames). Defaults: the reference's.
 *   lead 4 frames before the pull begins; draw 18 (ARCHERY.md: raise and draw 0.4-0.6 s); hold 10; after 5;
 *   slow 53 at rate [1/18, 1/12]; pull 18; wideRate 1/8; cutBefore 2; stay 28
 * A short flight (episode 2's is 7 m: 0.13 s) cannot hold 53 frames of 1/15: the slow stretch takes at most `share`
 * (0.55) of the flight and the pull-out at most up to 0.85 of it, so the arrow is always still in the air for the wide.
 */
export function archerShotTimes({ at = 0, distance, speed = 55, fps = 30, lead = 4, draw = 18, hold = 10, after = 5, slow = 53, rate = [1 / 18, 1 / 12], pull = 18, wideRate = 1 / 8, cutBefore = 2, stay = 28, share = .55 } = {}) {
  if (!(distance > 0)) throw new Error('cineArcherShot: give the distance from the archer to the target, in metres');
  const F = 1 / fps, flight = distance / speed, [r0, r1] = rate;
  const drawAt = at + lead * F, anchor = drawAt + draw * F, release = anchor + hold * F, cut = release + after * F;
  let nSlow = slow; while (nSlow > 12 && area(r0, r1, nSlow * F) > share * flight) nSlow--;
  const s1 = area(r0, r1, nSlow * F);
  let nPull = pull, rw = Math.max(wideRate, r1); while (area(r1, rw, nPull * F) > .85 * flight - s1 && (rw > r1 * 1.02 || nPull > 6)) { if (rw > r1 * 1.02) rw = Math.max(r1, rw * .9); else nPull--; }
  const s2 = area(r1, rw, nPull * F), rem = Math.max(1e-4, flight - s1 - s2);
  const slowEnd = cut + nSlow * F, wideAt = slowEnd + nPull * F, last = rem * Math.log(1 / rw) / (1 - rw), hit = wideAt + last;
  const cutToHit = Math.max(wideAt + 2 * F, Math.floor(hit * fps - cutBefore + 1e-6) * F), end = cutToHit + stay * F;
  const keys = [{ t: cut, rate: r0, cut: true, back: after * F }, { t: slowEnd, rate: r1 }, { t: wideAt, rate: rw }, { t: hit, rate: 1 }];
  const n = (a, b) => Math.round((b - a) * fps);
  return { fps, at, drawAt, anchor, release, cut, slowEnd, wideAt, hit, cutToHit, end, flight, distance, speed, slowFrames: nSlow, pullFrames: nPull, rate: [r0, r1], wideRate: rw, keys,
    shots: [{ id: 'draw', at, frames: n(at, cut) }, { id: 'loose', at: cut, frames: n(cut, cutToHit) }, { id: 'hit', at: cutToHit, frames: n(cutToHit, end) }] };
}

/**
 * An arrow's flight, a real arc: arrowFlight({ from, to, release, time | speed, gravity }) -> { at(s), hit, time, speed,
 * launch }. s is the SCENE's time (a slow motion slows the arrow because it slows the scene's clock). Give `time` and the
 * arrow lands on its cue (the speed is what that takes: a bow's is 50-60 m/s, ARCHERY.md section 2; `speed` is checked by
 * the caller), or give `speed` and the low arc is solved. at(s) -> { pos, dir (unit, nose along the path), vel, k (0..1
 * of the flight), on (in the air), done }.
 */
export function arrowFlight({ from, to, release = 0, time = null, speed = 55, gravity = 9.8 } = {}) {
  const a = vec(from), b = vec(to), dx = b.x - a.x, dz = b.z - a.z, R = Math.hypot(dx, dz) || 1e-6, dy = b.y - a.y, hx = dx / R, hz = dz / R;
  let vh, vy;
  if (time) { vh = R / time; vy = (dy + gravity * time * time / 2) / time; } else {
    const v2 = speed * speed, disc = v2 * v2 - gravity * (gravity * R * R + 2 * dy * v2), th = disc > 0 ? Math.atan((v2 - Math.sqrt(disc)) / (gravity * R)) : Math.PI / 4;
    vh = speed * Math.cos(th); vy = speed * Math.sin(th); time = R / vh;
  }
  const at = s => {
    const u = clamp(s - release, 0, time), y = vy * u - gravity * u * u / 2, vel = V3(hx * vh, vy - gravity * u, hz * vh);
    return { pos: V3(a.x + hx * vh * u, a.y + y, a.z + hz * vh * u), vel, dir: vel.clone().normalize(), k: u / time, on: s >= release && s < release + time, done: s >= release + time };
  };
  return { at, release, hit: release + time, time, speed: Math.hypot(vh, vy), launch: V3(hx * vh, vy, hz * vh).normalize(), from: a, to: b };
}

/** An arrow 0.9 m long whose nose is its -z end and whose middle is its origin (place it with placeArrow). `glow`: a
 *  colour its shaft gives off (the reference's bolt glows and is the brightest thing in both set-ups), or null. */
export function makeArrow({ length = .9, shaft = '#d8b47c', head = '#dfe4ec', fletch = '#f6f2e6', glow = 0xffe2a0, glowing = .22 } = {}) {
  const g = new T.Group(), box = (w, h, d, z, color, e = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color, roughness: .6, emissive: e ? glow : 0x000000, emissiveIntensity: e })); m.position.z = z; m.userData.noFrame = true; g.add(m); return m; };
  const e = glow ? glowing : 0; // (0.9 burned to a white bar under a look's bloom: the arrow is the brightest thing, and still an arrow)
  box(.04, .04, length - .16, .02, shaft, e); box(.08, .035, .13, -length / 2 + .1, head, e * .6); box(.05, .035, .08, -length / 2 + .02, head, e * .6);
  box(.15, .014, .2, length / 2 - .12, fletch, e); box(.014, .15, .2, length / 2 - .12, fletch, e);
  g.userData.length = length; g.visible = false;
  return g;
}
/** The streak a fast arrow leaves in a frame (the reference's release: a smear on the release frame, a streak half the
 *  picture's width long on the next, its tail on the third). One additive bar, laid behind the arrow by drawAndLoose for
 *  as far as the arrow went in the last frame: 1.7 m at full speed, nothing in slow motion (there the arrow is sharp). */
export function makeStreak({ color = 0xfff0c4, opacity = .75, width = .03 } = {}) {
  const m = new T.Mesh(new T.BoxGeometry(width, width, 1), new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }));
  m.visible = false; m.frustumCulled = false; m.userData.noFrame = true; m.userData.opacity = opacity; return m;
}
const NEGZ = V3(0, 0, -1), POSZ = V3(0, 0, 1);
/** Put an arrow with its middle at `mid`, its nose along `dir`. */
export function placeArrow(arrow, mid, dir) { arrow.visible = true; arrow.position.copy(mid); arrow.quaternion.setFromUnitVectors(NEGZ, dir.clone().normalize()); }

/**
 * The trail of a slow-motion arrow: sparks left in the air where the arrow has been (the reference: 6-9 of them between
 * the bow and the bolt, the gap 4% of the picture's width at first and 30% at the end). One spark every `every` metres
 * of flight; each hangs where it was shed, drifts a little, shrinks and is gone after `life` SCENE seconds (0.11 s: at
 * 1/15 that is 50 frames; at full speed 3 frames, so the same trail is a streak 5 m long behind a fast arrow).
 * A pure function of the scene's time: update(flight, s). Call update(null) to hide it.
 */
export function createArrowTrail(scene, { max = 48, every = .42, life = .11, size = .045, color = 0xffd890, opacity = .55 } = {}) {
  const geo = new T.BoxGeometry(1, 1, 1), mat = new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending });
  const pool = Array.from({ length: max }, () => { const m = new T.Mesh(geo, mat); m.visible = false; m.frustumCulled = false; m.userData.noFrame = true; scene.add(m); return m; });
  const h = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) - .5; };
  function update(flight, s) {
    for (const m of pool) m.visible = false;
    if (!flight || s < flight.release) return 0;
    let shown = 0;
    for (let i = 1; i <= max; i++) {
      const born = flight.release + i * every / flight.speed, age = s - born; if (born >= flight.hit || age < 0) break; if (age > life) continue;
      const m = pool[i - 1], p = flight.at(born).pos, k = age / life;
      m.visible = true; m.position.set(p.x + h(i, 1) * .1 + h(i, 4) * .5 * age, p.y + h(i, 2) * .1 - .35 * age, p.z + h(i, 3) * .1 + h(i, 5) * .5 * age);
      m.scale.setScalar(size * (.55 + .9 * Math.abs(h(i, 6))) * (1 - k) ** .6); m.rotation.set(h(i, 7) * 3, h(i, 8) * 3, 0); shown++;
    }
    return shown;
  }
  return { update, pool };
}

/**
 * The body and the bow of one shot: drawAndLoose(fig, { rig, pose, base, target, release, ... }) -> { at(s), flight, solve,
 * times: { raise, draw, anchor, release, hit }, arrow }.
 *   fig      the archer (a rigged figure: handL the bow hand, handR the string hand); rig: attachBowWithStrings(fig)
 *   pose     q => poses the figure with the pose keys q (the film's own posing: director.act, poseFigure)
 *   base     where and how it stands at the release: { x, z, yaw, twist, headYaw, ... } (side-on: archerYaw(from, to))
 *   target   the point the arrow lands on, in the world (a Vector3, [x, y, z], or an object: its world position)
 *   release  the SCENE time of the release; draw (0.6 s), raise (0.45 s), hold (seconds at anchor: 10 frames)
 *   time     the flight's length in seconds (the arrow lands on its cue), or speed (55 m/s)
 *   arrow    a makeArrow() the film has added to its scene (made here, not added, when absent)
 * The arms are solved once on the figure's own rig (cineBow.js solveBow) so that the arrow LEAVES along the arc that
 * lands on the target: the bow arm out along that line and straight, the string hand at the chin, its elbow folded high
 * behind (ARCHERY.md section 1). at(s) poses the figure for scene time s, turns the bow across the arrow's line, draws
 * the string to the string hand from the draw to the release, and puts the arrow on the string until the release, then
 * on its arc; it returns { q, arrow: { pos, dir, on, done }, drawn (0..1), released }.
 */
export function drawAndLoose(fig, { rig, pose, base = {}, target, release, draw = .6, raise = .45, hold = 10 / 30, time = null, speed = 55, gravity = 9.8, arrow = null, streak = null, fps = 30, straight = .06, sink = .1 } = {}) {
  const mark = vec(target), tAnchor = release - hold, tDraw = tAnchor - draw, tRaise = tDraw - raise;
  // aimed twice: at the target, then along the launch of the arc that lands on it from where the string hand is.
  // The bow arm is then laid STRAIGHT along the arrow's line (solveBow puts the bow hand 0.68 m out, which folds a
  // longer arm 90 degrees: the arrow's length is the draw's, hand to hand, and a little more)
  let sol = straightBowArm(fig, pose, base, solveBow(fig, pose, base, mark), straight), L = arrow?.userData.length ?? sol.bowHand.distanceTo(sol.anchor) + .12, nock = L / 2 + FINGERS, flight = null, to = mark;
  for (let n = 0; n < 2; n++) {
    const from = sol.anchor.clone().addScaledVector(sol.d, nock), flat = V3(mark.x - from.x, 0, mark.z - from.z).normalize();
    to = mark.clone().addScaledVector(flat, -(L / 2 - sink)); // the arrow's middle stops here: its point "sink" m into what it strikes
    flight = arrowFlight({ from, to, release, time, speed, gravity });
    sol = straightBowArm(fig, pose, base, solveBow(fig, pose, base, from.clone().addScaledVector(flight.launch, from.distanceTo(to))), straight);
  }
  arrow ??= makeArrow({ length: L }); streak ??= makeStreak();
  flight = arrowFlight({ from: sol.anchor.clone().addScaledVector(sol.d, nock), to, release, time, speed, gravity });
  const P = new T.Vector3(), Q = new T.Vector3();
  function at(s, rate = 1) { // rate: the scene's rate now (1 full speed): the streak is as long as the arrow went in the last film frame
    const q = { ...base, ...bowHandsPose(sol, s, tRaise, tDraw, tAnchor, release, base.twist ?? 0, base.headYaw ?? 0) };
    pose(q); fig.updateMatrixWorld(true);
    const hand = fig.handR.getWorldPosition(P).clone(), bowHand = fig.handL.getWorldPosition(Q).clone();
    const aiming = s >= tRaise && s < release + .9, drawing = s >= tDraw && s < release;
    const along = bowHand.clone().sub(hand), far = along.length() > .25, dHat = far ? along.clone().normalize() : sol.d;
    aimBowRig(rig, aiming ? sol.d : null, drawing ? hand.clone().addScaledVector(dHat, FINGERS) : null);
    const f = flight.at(s);
    if (s < tRaise - .6 || f.done) arrow.visible = false;
    else if (s < release) placeArrow(arrow, hand.clone().addScaledVector(dHat, nock), dHat); // (its tail in the fingers of the string hand, the shaft across the bow hand)
    else placeArrow(arrow, f.pos, f.dir);
    const len = f.on ? Math.min(flight.speed * rate / fps, f.pos.distanceTo(flight.from)) : 0;
    streak.visible = len > .25 && rate >= .25;
    if (streak.visible) { const tail = f.pos.clone().addScaledVector(f.dir, -L / 2); streak.position.copy(tail).addScaledVector(f.dir, -len / 2); streak.quaternion.setFromUnitVectors(POSZ, f.dir); streak.scale.set(1, 1, len); streak.material.opacity = streak.userData.opacity * clamp((rate - .25) / .5); }
    return { q, arrow: f, drawn: smooth(tDraw, tAnchor, s) * (s < release ? 1 : 0), released: s >= release };
  }
  return { at, flight, solve: sol, times: { raise: tRaise, draw: tDraw, anchor: tAnchor, release, hit: flight.hit }, arrow, streak, length: L };
}
/** The string sits in the fingers, this far ahead of the string hand's middle along the arrow: the arrow's tail is there and the string is
 *  drawn to there (drawn to the hand's middle, which solveBow puts by the chin, its end was 6 cm inside the head: check-film-bodies). */
const FINGERS = .09;
/** The bow arm of a solve laid straight along the arrow's line: the hand as far out on that line as the arm reaches. */
function straightBowArm(fig, pose, base, sol, elbow = .06) {
  const P = new T.Vector3();
  const cost = a => { pose({ ...base, armL: a, elbowL: elbow, armR: sol.R1.arm, elbowR: sol.R1.elbow }); fig.updateMatrixWorld(true); const h = fig.handL.getWorldPosition(P), s = h.clone().sub(sol.anchor).dot(sol.d); return h.distanceToSquared(sol.anchor.clone().addScaledVector(sol.d, s)) + (s < .4 ? (.4 - s) ** 2 : 0); };
  let best = Infinity, arm = null;
  for (const start of [sol.L.arm, [1.45, -.2, 0], [1.5, -1.2, 0], [1.2, -1.5, 0], [1.5, 0, -1.2], [1.5, 0, 1.2]]) {
    let x = [...start], c = cost(x);
    for (let step = .45; step > .003; step *= .6) for (let it = 0; it < 6; it++) { let moved = false; for (let i = 0; i < 3; i++) for (const sg of [-1, 1]) { const y = [...x]; y[i] += sg * step; const cy = cost(y); if (cy < c) { c = cy; x = y; moved = true; } } if (!moved) break; }
    if (c < best) { best = c; arm = x; }
  }
  pose({ ...base, armL: arm, elbowL: elbow, armR: sol.R1.arm, elbowR: sol.R1.elbow }); fig.updateMatrixWorld(true);
  return { ...sol, L: { arm, elbow, err: Math.sqrt(best) }, bowHand: fig.handL.getWorldPosition(new T.Vector3()) };
}
/** The yaw of an archer who stands side-on to a target with the bow arm (the left) toward it: archerYaw(from, to). */
export const archerYaw = (from, to) => { const a = vec(from), b = vec(to); return Math.atan2(b.z - a.z, -(b.x - a.x)); };

const snapshot = fig => { const S = subjectPoints(fig); return { ...S, figs: S.figs.map(f => ({ ...f, feet: f.feet.clone(), top: f.top.clone() })) }; };
const together = (A, B, forward) => { const ground = Math.min(A.ground, B.ground); return { figs: [...A.figs, ...B.figs], whole: [...A.whole, ...B.whole], forward, ground, height: Math.max(A.ground + A.height, B.ground + B.height) - ground, centre: A.centre.clone().add(B.centre).multiplyScalar(.5) }; };

/**
 * The whole sequence from an archer, a target and a start time:
 *   const seq = archerShot({ archer, rig, pose, base, target, aim, at });   // or times: archerShotTimes(...) from the story
 *   director:  t => { const s = seq.directAt(t); ...pose the target and everything else with s, the scene's time... }
 *   scene.add(seq.arrow, seq.streak)   (the arrow and the streak it leaves at full speed are made here; hide both in the film's reset)
 *   shots:     seq.shots = [{ id: 'draw' | 'loose' | 'hit', at, end, frames, kind, cam, smear? }]   (cams are (t, k) -> pose)
 *   blows:     seq.impact (for impactCam and the film's impact list), seq.clock already holds the hit-stop
 *   the check: seq.arrows (auditCamera's `arrows`), seq.plan (each shot's kind)
 * Options (the reference's numbers; REFERENCE-02.md of round 02 has the frames they were read from):
 *   archer   the figure; rig, pose, base: as drawAndLoose (the archer is read at the full draw to place the lenses)
 *   target   the figure struck, standing where it stands when it is struck (posed before this call); aim: the point on it
 *            the arrow lands on (a Vector3 or an Object3D such as a buckle; default: its chest height)
 *   at / times   the film time of the first frame, or archerShotTimes(...) already made for the cut list; speed 55 m/s
 *   side     1 or -1: which side of the line of fire the lenses are on (1: the archer's chest side: the arrow flies to
 *            screen right in every shot; all three shots stay on one side of the line)
 *   arrowShare .42   the drawn arrow's share of the picture's width at full draw, string hand to bow hand (the reference: 44%)
 *   from .95      the archer's size when the pull begins (the lens goes in from here to the close-up while he pulls)
 *   creep .15     the push a second through the hold at full draw (the reference: 15-20%)
 *   size .62, push .055, x -.5   the archer in the slow-motion wide: his share of the picture's height, the push a
 *            second, where he stands across the picture (-1..1: -.5 is 25% across)
 *   lead .36      where the arrow is across the picture when the slow motion ends (-1..1: .36 is 68% across)
 *   rack 2 / 3    how far through the slow motion the focus goes from the archer to the arrow (12 frames)
 *   wide { side -38, fov 46, height .55 m, margin .1 }   the pull-out's wide: archer and target whole, the lens `side` degrees round
 *            from square to the line of fire: under 0 toward the target's end (what the arrow is going to is the nearer and the
 *            larger, the archer beyond it, and both stay in the picture all through the pull-out), over 0 toward the archer's, 0: a profile
 *   hit { size 1.2, side -40, height 'chest', fov 36 }   the lens on the target for the arrival, from the archer's side of him
 *   stop 3        frames of hit-stop on the arrival (0: none); weight 3
 */
export function archerShot({ archer, rig, pose, base = {}, target, aim = null, at = 0, times = null, speed = 55, fps = 30, side = 1, arrow, arrowShare = .42, from = .95, creep = .15,
  size = .62, push = .055, x = -.5, lead = .36, rack = 2 / 3, fstop = 2, wide = {}, hit = {}, stop = 3, weight = 3, letterbox = LETTERBOX, shooter = null, ...timing } = {}) {
  arrow ??= null;
  // shooter (opt-in; the archery skill, cineArchery.js createArcher(...).shooter()): a function that is handed what
  // drawAndLoose is handed and returns what it returns, so another archer (a bow arm solved straight on any figure, a
  // left-handed one, a bigger arrow) plays the body, the bow and the arrow inside this sequence. With it, `rig` is not
  // needed and the hands are read from its `hands: { string, bow }`. Without it nothing here is changed.
  const F = 1 / fps, tgt = snapshot(target), aimAt = aim ? vec(aim) : tgt.figs[0].feet.clone().lerp(tgt.figs[0].top, .62);
  const stand = V3(base.x ?? archer.position.x, tgt.ground, base.z ?? archer.position.z);
  const TM = times ?? archerShotTimes({ at, distance: Math.hypot(aimAt.x - stand.x, aimAt.z - stand.z), speed, fps, ...timing });
  const warp = timeRamp(TM.keys), release = TM.release; // (before the cut the scene's clock is the film's: the release's scene time is its film time)
  const looseArgs = { rig, pose, base, target: aimAt, release, draw: TM.anchor - TM.drawAt - .12, raise: .12 + (TM.drawAt - TM.at) + .3, hold: release - TM.anchor, time: TM.flight, arrow };
  const loose = shooter ? shooter({ ...looseArgs, archer, fps, times: TM }) : drawAndLoose(archer, looseArgs);
  const fl = loose.flight, sol = loose.solve, L = loose.length;
  // the hit-stop holds the scene (both bodies, the arrow in the plate) for `stop` frames on the arrival, then it goes on; it is not caught up
  const hitFilm = TM.hit, clock = t => warp(t < hitFilm ? t : t < hitFilm + stop * F ? hitFilm : t - stop * F);
  // ---- the archer at full draw, read once: where the hands, the eye and the line of the arrow are
  loose.at(release - .5 * F);
  const A = snapshot(archer), d = V3(fl.launch.x, 0, fl.launch.z).normalize(), f = V3(-d.z, 0, d.x).multiplyScalar(side), up = V3(0, 1, 0);
  const strHand = (loose.hands?.string ?? archer.handR).getWorldPosition(new T.Vector3()), bowHand = (loose.hands?.bow ?? archer.handL).getWorldPosition(new T.Vector3()), eye = A.figs[0].eyes ?? A.figs[0].top;
  const arrowMid = strHand.clone().lerp(bowHand, .5).addScaledVector(sol.d, .12);
  const hfov = fov => 2 * Math.atan(Math.tan(fov * D2R / 2) * 16 / 9);
  // ---- 1. the draw: from a medium of the archer in to the bow hand, the arrow and the eye, while he pulls; then a creep
  const cFov = 30, Wm = strHand.distanceTo(bowHand) / arrowShare, // (the drawn arrow, string hand to bow hand: 42% of the picture's width)
     D1 = Wm / (2 * Math.tan(hfov(cFov) / 2)), D0 = (A.height / (from * (1 - 2 * letterbox))) / (2 * Math.tan(cFov * D2R / 2));
  const n1 = f.clone().multiplyScalar(Math.cos(16 * D2R)).addScaledVector(d, Math.sin(16 * D2R)); // on the chest side, 16 degrees toward the target: the face three-quarter, one eye over the arrow
  const look1 = strHand.clone().lerp(bowHand, .5).add(V3(0, .1 * (eye.y - arrowMid.y), 0)), // (string hand and eye 29% across, bow hand 71%: the reference's eye 26-38%, its fist 66%)
     look0 = A.centre.clone().lerp(look1, .45); look0.y = lerp(A.ground + .62 * A.height, look1.y, .5);
  const drawCam = t => {
    const k = 1 - (1 - smooth(TM.at, TM.anchor, t)) ** 1.6, held = Math.max(0, t - TM.anchor); // the lens is fastest as the pull begins and arrives with the anchor
    const D = Math.exp(lerp(Math.log(D0), Math.log(D1), k)) / (1 + creep * held), look = look0.clone().lerp(look1, k).addScaledVector(d, .06 * Wm * held * 2); // (the reference's picture slides 6% of its width in the 10 frames of the hold)
    return { pos: look.clone().addScaledVector(n1, D).add(V3(0, .04 * D, 0)), look, fov: cFov, lens: { fstop, focus: D } };
  };
  // ---- 2. the wide in slow motion: three-quarter front of the archer, him in the left third; the bearing is found so
  // that the arrow is `lead` across the picture when the slow motion ends, with the picture's own push counted
  // (a real arrow at 1/15 goes 6 m in the 53 frames: a long lens, far off, holds it: the lens is 1.5 times as far from the archer as
  //  the arrow gets in the slow motion, which sets the angle of view: 20 degrees at 55 m/s; a short flight gets a wider one)
  const sEnd = warp(TM.slowEnd - 1e-6), pEnd = fl.at(sEnd).pos, wFov = clamp(2 * Math.atan(A.height / (size * (1 - 2 * letterbox) * 2) / (1.5 * Math.max(.5, pEnd.distanceTo(fl.from)))) / D2R, 14, 34);
  const slowAt = th => { const c0 = frameFor(A, { size, side: (th - 90) * side, facing: Math.atan2(-f.x, -f.z), height: sol.anchor.y - A.ground, x: x * side, fov: wFov, headroom: .16 }); /* (level with the arrow: it stays at one height in the picture as it comes) */ return pushIn(() => ({ pos: c0.pos.clone(), look: c0.look.clone(), fov: c0.fov, roll: 0 }), { from: TM.cut, rate: push }); };
  const leadOf = th => { const c = slowAt(th)(TM.slowEnd); const q = toScreen(c, pEnd); return q.z > .3 ? q.x * side : 9; };
  let lo = 3, hi = 78; if (leadOf(hi) < lead) lo = hi; else if (leadOf(lo) > lead) hi = lo; else for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (leadOf(m) < lead) lo = m; else hi = m; }
  const bearing = (lo + hi) / 2, slowCam0 = slowAt(bearing), slowBase = slowCam0(TM.cut), slowCam = t => { const c = slowCam0(t), dt = t - TM.cut; c.pos = c.pos.clone().addScaledVector(d, -.12 * dt); return c; }; // (it slides away from the way the arrow goes: the space ahead of the arrow opens)
  // ---- 3. the pull-out: archer and target whole, square to the line of fire, the lens low; then it goes on pushing
  const both = together(A, tgt, f.clone()), W = frameFor(both, { size: .7, side: (wide.side ?? -38) * side, facing: Math.atan2(-f.x, -f.z), height: wide.height ?? .55, fov: wide.fov ?? 46, margin: wide.margin ?? .1 }); // (0.7 cannot hold two figures 18 m apart: the lens backs off until both are inside the margins; 0.7 and not more, so that the frame is centred on them and not hung from their heads)
  const wideCam = pushIn(() => ({ pos: W.pos.clone(), look: W.look.clone(), fov: W.fov, roll: 0 }), { from: TM.wideAt, rate: .05 });
  const looseCam = t => {
    const a = slowCam(Math.min(t, TM.slowEnd + (t - TM.slowEnd) * .35)), s = clock(t), ap = fl.at(s).pos;
    const rk = smooth(TM.cut + (TM.slowEnd - TM.cut) * rack, TM.cut + (TM.slowEnd - TM.cut) * rack + 12 * F, t);
    if (t <= TM.slowEnd) return { ...a, lens: { fstop, focus: lerp(eye.distanceTo(a.pos), ap.distanceTo(a.pos), rk), focusIntent: 'object' } };
    const k = smooth(TM.slowEnd, TM.wideAt, t), b = wideCam(Math.max(t, TM.wideAt)), pos = a.pos.clone().lerp(b.pos, k), look = a.look.clone().lerp(b.look, k);
    return { pos, look, fov: lerp(a.fov, b.fov, k ** .6), roll: 0, lens: { fstop: lerp(fstop, 5.6, k), focus: ap.distanceTo(pos), focusIntent: 'object' } }; // (the lens opens ahead of its travel: a zoom out, then the dolly)
  };
  // ---- 4. the arrival: on what was shot at, from the archer's side of him, the arrow coming in from screen left
  const hitCam0 = frameFor(tgt, { size: hit.size ?? 1.05, side: (hit.side ?? -40) * side, facing: Math.atan2(d.x, d.z), height: hit.height ?? 'chest', fov: hit.fov ?? 36, x: .18 * side, headroom: .12 });
  const hitCam = pushIn(() => ({ pos: hitCam0.pos.clone(), look: hitCam0.look.clone(), fov: hitCam0.fov, roll: 0, lens: { fstop: 2.8, focus: hitCam0.pos.distanceTo(aimAt) } }), { from: TM.cutToHit, rate: .09 });
  const cams = { draw: drawCam, loose: looseCam, hit: hitCam }, kinds = { draw: 'archerDraw', loose: 'arrowSlow', hit: 'free' };
  const shots = TM.shots.map(s => ({ ...s, end: s.at + s.frames * F, kind: kinds[s.id], cam: cams[s.id] }));
  // the release's own frames ask for a shutter where a renderer draws one sample a frame: the arrow is a streak for 3 frames
  shots[0].smear = t => (t >= release - .5 * F && t < release + 3.5 * F ? 6 : 0);
  shots[1].smear = t => (t > TM.slowEnd && t < TM.wideAt ? 3 : 0);
  const direct = (s, rate = 1) => loose.at(s, rate);
  /** Pose the archer, the bow, the arrow and its streak for FILM time t; returns the scene's time, for the rest of the scene. */
  const directAt = t => { const s = clock(t); loose.at(s, t >= hitFilm ? 1 : warp.rate(t)); return s; };
  const arrowPos = t => { const s = clock(t); if (s < loose.times.raise) return null; if (s >= fl.hit) return aimAt.clone(); return s < release ? arrowMid.clone() : fl.at(s).pos; };
  return {
    times: TM, warp, clock, shots, cams, direct, directAt, loose, flight: fl, arrow: loose.arrow, streak: loose.streak, aim: aimAt, fov: { draw: cFov, slow: wFov }, bearing, line: d, side: f,
    impact: { t: hitFilm, weight, stop: stop * F, at: aimAt.toArray(), dir: [d.x, -.15, d.z], by: archer.name, to: target.name, res: 'hit' },
    arrows: [{ name: `${archer.name ?? 'the archer'}'s arrow`, pos: arrowPos, release, slow: [TM.cut, TM.slowEnd], rate: t => warp.rate(t), target: aimAt, hit: hitFilm }],
    plan: { draw: { kind: 'archerDraw', subject: archer }, loose: { kind: 'arrowSlow', subject: archer, size: [.5, .9] }, hit: { kind: 'free', subject: target, size: [.9, 1.7] } },
    framing: { draw: [D0, D1], slow: slowBase, wide: W, hit: hitCam0 },
  };
}
