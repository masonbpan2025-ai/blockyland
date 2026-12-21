// Archery for any rigged figure of a film (film/guides/ARCHERY.md): a bow that is built to be drawn, an archer whose
// arms are solved every frame on the body as it stands, walks or rides, one shot as beats with the reference's frame
// counts, a rank that looses on an order, arrows on real arcs that stay in what they strike, a struck body that
// answers, a heavy target that takes many arrows before it goes down, and the audit behind check-film-archery.mjs.
// The references are outputs/references/horse-archery (7.53-8.43 s), pillager-invasion (33.2-34.3 s, 55.2-57.5 s) and
// fight-reference (10:11.6-10:13.6, 10:21.9-10:23.9), read at 30 fps: outputs/skill-tests/archery/round-01/REFERENCE.md.
//
//   makeBow(o)                      a bow: a grip the fist closes on, limbs that bend as the string comes back (the string's
//                                   length is kept), a string of two straight runs to the fingers and one at rest
//   makeWarArrow(o)                 an arrow that reads at film distance (0.98 m; the reference's is as long as the draw)
//   flightArc({ from, to, ... })    a real arc under gravity, low or high, nose along its path
//   createArcher(fig, { hand, pose, root })   the archer: bow in the bow hand ('L': right-handed), quiver, fists that turn
//     .apply(body, ctl)             one frame: the body posed, both arms by IK on it, the bow, the string and the arrow
//     .shots([{ release, target, ... }])   shots as beats -> a director s => state (take, nock, raise, draw, hold, release,
//                                   follow-through, recover), each arrow on its arc and then in what it struck
//     .shooter(o)                   the same shot behind cineArcherShot.archerShot (its `shooter` option)
//   SHOT                            the beats' frame counts, from the reference
//   rankOrder(n, { order, since })  when each archer of a rank draws and looses after an order: nobody together, and (since) the
//                                   cycle spread over the seconds the rank is seen before it
//   seatArrow, arrowSeat, bodyBox   an arrow IN what it hit: seated in the part's solid on the arrival, read back for the audit
//   stagger(hits, s, o)             what a struck body does on the hit frame and after, scaled to its weight
//   woundedAdvance(o)               a heavy target that keeps coming through hits, slows, kneels and falls
//   fallForward(k, fig)             pose keys for a body going down onto its knees and then its face
//   auditArchery(o)                 what a viewer would name on a paused frame, as findings by kind
//
// Everything is a pure function of the scene's time; nothing here names a character, a set or a film.
import * as T from 'three';
import { wristFists } from './ironFigure.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, smooth = (a, b, x) => ease((x - a) / (b - a));
const easeOut = k => 1 - (1 - clamp(k)) ** 2, easeIn = k => clamp(k) ** 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const vec = p => (p?.isVector3 ? p.clone() : p?.isObject3D ? p.getWorldPosition(new T.Vector3()) : V(p[0], p[1], p[2]));
const UP = V(0, 1, 0), NEGZ = V(0, 0, -1), POSZ = V(0, 0, 1), D2R = Math.PI / 180;
const slerpDir = (a, b, k) => { const q = new T.Quaternion().setFromUnitVectors(a, b); return a.clone().applyQuaternion(new T.Quaternion().slerp(q, k)).normalize(); };
const shownIn = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
const hash = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const FPS = 30;
const F = 1 / FPS;

// ------------------------------------------------------------------ few meshes (a rank of twelve archers was 364 bow and quiver meshes and 198 arrow meshes: round 01's review, M3)
const ONE = V(1, 1, 1), _bm = new T.Matrix4(), _bv = new T.Vector3();
/**
 * Several boxes as ONE mesh with vertex colours: one draw call and one shadow caster where each box was its own.
 * boxes(material) -> { add(w, h, d, colour, at) -> piece, build() -> Mesh, place(piece, at, quat, scale) }: a piece
 * that moves (a limb's segment, a string's run) is rewritten in place each frame it is set.
 */
function boxes(material) {
  const P = [], N = [], C = [], I = [], c = new T.Color(); let mesh = null, pos = null, nor = null;
  const add = (w, h, d, colour, at = [0, 0, 0]) => {
    const g = new T.BoxGeometry(w, h, d), base = P.length / 3, p = g.attributes.position.array, n = g.attributes.normal.array; c.set(colour);
    for (let i = 0; i < p.length; i += 3) { P.push(p[i] + at[0], p[i + 1] + at[1], p[i + 2] + at[2]); N.push(n[i], n[i + 1], n[i + 2]); C.push(c.r, c.g, c.b); }
    for (const i of g.index.array) I.push(base + i);
    const piece = { base, p0: Float32Array.from(p), n0: Float32Array.from(n) }; g.dispose(); return piece;
  };
  const build = () => { const g = new T.BufferGeometry(); pos = new T.Float32BufferAttribute(P, 3); nor = new T.Float32BufferAttribute(N, 3); g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); mesh = new T.Mesh(g, material); return mesh; };
  const place = (piece, at, quat, scale = ONE) => {
    _bm.compose(at, quat, scale);
    for (let i = 0; i < 24; i++) { _bv.fromArray(piece.p0, i * 3).applyMatrix4(_bm); pos.setXYZ(piece.base + i, _bv.x, _bv.y, _bv.z); _bv.fromArray(piece.n0, i * 3).applyQuaternion(quat); nor.setXYZ(piece.base + i, _bv.x, _bv.y, _bv.z); }
    pos.needsUpdate = nor.needsUpdate = true;
  };
  return { add, build, place };
}
const MATS = new Map(), GEOS = new Map();
/** One material for every piece of one kind (vertex colours carry the wood, the wrap, the vanes). */
const sharedMat = (key, make) => { let m = MATS.get(key); if (!m) MATS.set(key, m = make()); return m; };
const _bq = new T.Quaternion(), _be = new T.Euler(), _bv2 = new T.Vector3(), _bv3 = new T.Vector3();

// ------------------------------------------------------------------ the bow
/**
 * A bow that is built to be drawn. Its own frame: +Y up the upper limb, -Z at the target (the bow's back), +Z at the
 * archer (the string's side). The middle of the grip is the origin: the group goes on a hand's grip and the fist closes
 * on it. The arrow passes over the top of the fist at `shelf` (0.135 m above the grip's middle) through a window cut
 * in the riser, so string, arrow and bow share one plane.
 *   const bow = makeBow({ length: 1.5, brace: .18 }); hand.add(bow);
 *   bow.userData.set(nock)   nock: where the fingers hold the string, in the bow's frame (a Vector3), or null: at rest.
 *                            The limbs bend toward where two straight runs from their tips to that point would be as
 *                            long as the string at rest, and take `flex` (half) of that bend; at rest the string is one
 *                            straight run.
 * Each limb is `segments` (4) pieces of 16 cm. (Six pieces of 11 cm were under the size check-film-bodies takes as a part of a body, except
 * when the bow's cant turned one diagonal to the world: that piece then read as floating, its neighbours not being parts.)
 *   bow.userData: { length, brace, shelf, tips: [upper, lower] (bow frame, as last set), nock (as last set), rest (the
 *                   nock point at rest), bend (rad, the limbs' turn), bend0, maxDraw (how far back the string can come) }
 */
export function makeBow({ length = 1.5, brace = .18, give = .07, flex = .5, shelf = .135, wood = '#4a2a14', belly = '#7a4a22', wrap = '#241a14', tip = '#e9dfc6', string = '#f0ead8', segments = 4, limbW = .06, limbT = .046, side = 1 } = {}) {
  const g = new T.Group(); g.name = 'bow';
  // (round 02: one mesh for the wood (riser, limbs, tips: rewritten in place as the limbs bend) and one for the string, with materials every bow
  //  shares; it was 15 meshes and 5 materials a bow, 13 of them casting shadows)
  const wood_ = boxes(sharedMat('bow', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 })));
  const str_ = boxes(sharedMat('string:' + string, () => new T.MeshStandardMaterial({ color: string, roughness: .6, emissive: string, emissiveIntensity: .08 })));
  // the riser: a wrapped grip inside the fist, a window beside the arrow above it, a short block below
  const Y1 = shelf + .085, Y0 = -.12;                      // where the limbs spring from
  wood_.add(.05, .225, .055, wrap, [0, 0, 0]);
  wood_.add(.03, Y1 - .105, .05, wood, [side * .042, (Y1 + .105) / 2, 0]); // the window: the riser stands beside the arrow
  wood_.add(.07, .02, .06, belly, [side * .012, .104, 0]);      // the shelf the arrow lies on, on top of the fist
  const Lm = (length - (Y1 - Y0)) / 2;                       // each limb's own length
  const limbs = [1, -1].map(() => Array.from({ length: segments }, (_, i) => {
    const k = i / (segments - 1), w = lerp(limbW, limbW * .62, k), t = lerp(limbT, limbT * .66, k);
    return wood_.add(w, Lm / segments * 1.12, t, i % 2 ? belly : wood);
  }));
  const tips = [1, -1].map(() => wood_.add(limbW * .8, .05, limbT * 1.25, tip));
  const runs = [0, 1].map(() => str_.add(.016, 1, .016, '#ffffff'));
  const woodMesh = wood_.build(), stringMesh = str_.build(); woodMesh.name = 'bow wood'; stringMesh.name = 'bow string';
  woodMesh.castShadow = true; stringMesh.castShadow = false; g.add(woodMesh, stringMesh);
  const tipAt = (s, beta) => { const r = beta > 1e-4 ? Lm / beta : 0; return V(0, (s > 0 ? Y1 : Y0) + s * (beta > 1e-4 ? r * Math.sin(beta) : Lm), beta > 1e-4 ? r * (1 - Math.cos(beta)) : 0); };
  // the limbs' turn at rest: the tips stand `brace` behind the grip
  let b0 = .1; for (let lo = .01, hi = 1.6, i = 0; i < 40; i++) { b0 = (lo + hi) / 2; if (tipAt(1, b0).z < brace) lo = b0; else hi = b0; }
  const stringLen = tipAt(1, b0).y - tipAt(-1, b0).y, rest = V(0, shelf, brace);
  const runsLen = (beta, n) => tipAt(1, beta).distanceTo(n) + tipAt(-1, beta).distanceTo(n);
  const U = g.userData; Object.assign(U, { length, brace, shelf, rest, bend0: b0, limb: Lm, stringLen, roots: [Y1, Y0] });
  // how far back the string can come before the limbs are bent double (1.9 rad): the bow's full draw
  { let lo = 0, hi = 1.4; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (runsLen(1.9, V(0, shelf, brace + m)) > stringLen) hi = m; else lo = m; } U.maxDraw = lo; }
  U.set = (nock = null) => {
    const n = nock ? nock.clone() : rest.clone();
    // the string does not stretch: bend the limbs until the two runs to the fingers are as long as it is
    // (it gives a little, `give` of its length at a draw of 0.62 m: without it limbs this short would bend to a half circle)
    let beta = b0; const want = stringLen * (1 + give * clamp((n.z - brace) / .62));
    if (runsLen(b0, n) > want + 1e-5) { let lo = b0, hi = 1.9; for (let i = 0; i < 24; i++) { beta = (lo + hi) / 2; if (runsLen(beta, n) > want) lo = beta; else hi = beta; } }
    else if (runsLen(b0, n) < stringLen - 1e-5) { let lo = .02, hi = b0; for (let i = 0; i < 24; i++) { beta = (lo + hi) / 2; if (runsLen(beta, n) > stringLen) lo = beta; else hi = beta; } } // (the string forward of its rest for a frame after the release)
    // (flex: how much of that bend the limbs take. At 1 limbs this short curl to a half circle at the full draw, which reads as a toy; the
    //  reference's bow is rigid and only its string moves. At 0.5 the limbs turn about 20 degrees more than at rest and the string is a fifth longer.)
    beta = b0 + (beta - b0) * flex;
    limbs.forEach((segs, li) => { const s = li ? -1 : 1, y0 = s > 0 ? Y1 : Y0, r = Lm / beta;
      segs.forEach((m, i) => { const th = beta * (i + .5) / segments; wood_.place(m, _bv2.set(0, y0 + s * r * Math.sin(th), r * (1 - Math.cos(th))), _bq.setFromEuler(_be.set(s * th, 0, 0))); }); });
    const tp = [tipAt(1, beta), tipAt(-1, beta)];
    tips.forEach((m, i) => wood_.place(m, tp[i], _bq.setFromEuler(_be.set((i ? -1 : 1) * beta, 0, 0))));
    const lens = runs.map((m, i) => { const d = n.clone().sub(tp[i]), len = d.length(); str_.place(m, tp[i].clone().addScaledVector(d, .5), _bq.setFromUnitVectors(UP, d.clone().divideScalar(len || 1)), _bv3.set(1, len, 1)); return len; });
    // (what is drawn, for the lens's culling and for the checks that read a mesh's box: the bow as it now stands, the string as it now runs)
    // (the two boxes share no face: check-film-outfits reads two boxes with a face in one plane as layers that flicker)
    const zMax = Math.max(tp[0].z, tp[1].z) + .035;
    woodMesh.geometry.boundingBox.min.set(-.07, tp[1].y - .05, -.05); woodMesh.geometry.boundingBox.max.set(.07, tp[0].y + .05, zMax);
    stringMesh.geometry.boundingBox.min.set(-.008, tp[1].y, Math.min(tp[0].z, tp[1].z, n.z) - .008); stringMesh.geometry.boundingBox.max.set(.008, tp[0].y, Math.max(tp[0].z, tp[1].z, n.z) + .008);
    for (const m of [woodMesh, stringMesh]) m.geometry.boundingBox.getBoundingSphere(m.geometry.boundingSphere);
    U.tips = tp; U.nock = n; U.bend = beta; U.runs = lens;
    return U;
  };
  U.set(null);
  return g;
}

/** An arrow that reads at film distance: nose along its own -Z, its middle at the origin (the reference's arrow is as
 *  long as the draw, with a white head and white vanes a quarter of its length). userData.length. */
export function makeWarArrow({ length = .98, shaft = '#c89a58', head = '#e6e9ee', fletch = '#f4efe2', thick = .034, glow = 0 } = {}) {
  const g = new T.Group(); g.name = 'arrow';
  // (round 02: every arrow of one kind shares one geometry and one material; an arrow was six meshes with a material each)
  const key = [length, shaft, head, fletch, thick, glow].join('|'); let geo = GEOS.get('arrow:' + key);
  if (!geo) {
    const b = boxes(null), box = (w, h, d, z, colour) => b.add(w, h, d, colour, [0, 0, z]);
    box(thick, thick, length - .14, .02, shaft);
    box(.085, thick * .9, .1, -length / 2 + .1, head); box(.05, thick * .9, .07, -length / 2 + .03, head);
    box(.16, .012, .2, length / 2 - .14, fletch); box(.012, .16, .2, length / 2 - .14, fletch);
    box(thick * 1.15, thick * 1.15, .03, length / 2 - .015, '#3a2a1c');
    geo = b.build().geometry; GEOS.set('arrow:' + key, geo);
  }
  // (a glowing arrow glows in one colour, the shaft's: its own colours are vertex colours, which an emissive colour does not take)
  const m = new T.Mesh(geo, sharedMat('arrow:' + glow + (glow ? shaft : ''), () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: glow ? shaft : 0x000000, emissiveIntensity: glow })));
  m.name = 'arrow'; m.userData.noFrame = true; g.add(m);
  g.userData.length = length; g.userData.noFrame = true; g.visible = false;
  return g;
}
/** The streak a fast arrow leaves in one frame: an additive bar laid behind it for as far as it went in that frame. */
export function makeArrowStreak({ color = 0xfff4d8, opacity = .7, width = .028 } = {}) {
  let geo = GEOS.get('streak:' + width); if (!geo) GEOS.set('streak:' + width, geo = new T.BoxGeometry(width, width, 1));
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending }));
  m.visible = false; m.frustumCulled = false; m.userData.noFrame = true; m.userData.opacity = opacity; return m;
}
export function placeArrow(arrow, mid, dir) { arrow.visible = true; arrow.position.copy(mid); arrow.quaternion.setFromUnitVectors(NEGZ, dir.clone().normalize()); }

/**
 * An arrow's flight, a real arc under gravity: flightArc({ from, to, release, speed | time, arc: 'low' | 'high' }) ->
 * { at(s) -> { pos, dir, vel, k, on, done }, release, hit, time, speed, launch, elevation (rad), apex (m above `from`) }.
 * `speed` (a war bow sends an arrow at 45-60 m/s) solves the low arc (an aimed shot) or the high one (a lob); `time`
 * lands it on a cue and the speed is whatever that takes (check it: speed says). s is the scene's time.
 */
export function flightArc({ from, to, release = 0, time = null, speed = 52, gravity = 9.8, arc = 'low' } = {}) {
  const a = vec(from), b = vec(to), dx = b.x - a.x, dz = b.z - a.z, R = Math.hypot(dx, dz) || 1e-6, dy = b.y - a.y, hx = dx / R, hz = dz / R;
  let vh, vy;
  if (time) { vh = R / time; vy = (dy + gravity * time * time / 2) / time; } else {
    const v2 = speed * speed, disc = v2 * v2 - gravity * (gravity * R * R + 2 * dy * v2);
    const th = disc > 0 ? Math.atan((v2 + (arc === 'high' ? 1 : -1) * Math.sqrt(disc)) / (gravity * R)) : Math.PI / 4;
    vh = speed * Math.cos(th); vy = speed * Math.sin(th); time = R / vh;
  }
  const at = s => {
    const u = clamp(s - release, 0, time), vel = V(hx * vh, vy - gravity * u, hz * vh);
    return { pos: V(a.x + hx * vh * u, a.y + vy * u - gravity * u * u / 2, a.z + hz * vh * u), vel, dir: vel.clone().normalize(), k: u / time, on: s >= release && s < release + time, done: s >= release + time };
  };
  return { at, release, hit: release + time, time, speed: Math.hypot(vh, vy), launch: V(hx * vh, vy, hz * vh).normalize(), elevation: Math.atan2(vy, vh), apex: vy > 0 ? vy * vy / (2 * gravity) : 0, from: a, to: b, range: R };
}

// ------------------------------------------------------------------ the shot's beats (frames at 30 a second)
/**
 * One shot as beats, in frames, from the reference (REFERENCE.md; ARCHERY.md section 2):
 *   take 6      the string hand goes up to the quiver                         (ours: the reference's arrows are nocked at the cut)
 *   grasp 3     it closes on an arrow
 *   nock 8      it brings the arrow down onto the string and the bow hand
 *   set 4       nocked, low, the eyes already on the target (at least this; a waiting archer stays here)
 *   raise 5     the bow comes up, the bow arm opens to straight            (horse-archery 7.800-7.900: 4 frames)
 *   draw 6      the string comes back to the face, begun 2 frames before the raise ends: up and drawn in 9 frames
 *               (7.800-8.033: 8 frames; a shot the lens goes in on draws in 12-18)
 *   hold 10     at full draw, alive                                         (8.033-8.333: 10 frames; pillager 55.23-55.57: 10;
 *                                                                            fight 10:11.63-10:12.30: 20)
 *   release     on one frame: the string and the limbs are forward on the next (8.367), the arrow a length out
 *   back 2      the string hand flies back past the ear                     (pillager f1668: a blur, low and back, in 2)
 *   rock        the bow tips forward in the hand 20 degrees in 2 frames and comes back over 10 (8.367-8.433)
 *   follow 12   the bow arm stays out, the eyes follow the arrow            (fight 10:23.3: held 14 frames)
 *   recover 10  the bow comes down, or the hand goes for the next arrow
 */
export const SHOT = { take: 6, grasp: 3, nock: 8, set: 4, raise: 5, draw: 6, overlap: 2, hold: 10, back: 2, follow: 12, recover: 10 };
/** A release time half a frame before a frame of the film, at or after t: the first frame after it shows the arrow one
 *  length out and the string forward, as the reference's release frame does (horse-archery 8.367). */
export const releaseAt = (t, fps = FPS) => (Math.ceil(t * fps - 1e-6) - .5) / fps;
/** The scene times of one shot's beats from its release: shotTimes(release, { ...SHOT overrides, take: false }). */
export function shotTimes(release, o = {}, fps = FPS) {
  const B = { ...SHOT, ...o }, f = 1 / fps, anchor = release - B.hold * f, draw = anchor - B.draw * f, raise = draw + B.overlap * f - B.raise * f;
  const nocked = raise - B.set * f, taking = o.take !== false, nock = nocked - (taking ? B.nock * f : 0), grasp = nock - (taking ? B.grasp * f : 0), take = grasp - (taking ? B.take * f : 0);
  return { take, grasp, nock, nocked, raise, raised: raise + B.raise * f, draw, anchor, release, back: release + B.back * f, follow: release + B.follow * f, recover: release + (B.follow + B.recover) * f, taking, B };
}

// ------------------------------------------------------------------ the archer
const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _v3 = new T.Vector3();
/**
 * Make a rigged figure (ironFigure.js makeFigure, the cast kit's person()) an archer:
 *   const archer = createArcher(fig, { hand: 'L', pose: q => director.act(fig, where, t, q), root: scene });
 *     hand   the BOW hand: 'L' for a right-handed archer (the string comes to the right of the face), 'R' for a left-handed one
 *     pose   q => poses the figure with the pose keys q, however the film poses its figures. It is called twice a frame:
 *            once for the body, once more with both arms by IK (ikL, ikR, poleL, poleR)
 *     root   the Object3D arrows in the world are added to (the scene)
 *     bow, arrow   options of makeBow / makeWarArrow; quiver: false for none; open: how far the chest is turned to the
 *            target from side-on (0.12 rad); cant: the bow's lean at full draw (18 degrees, its top toward the string side);
 *            cheek: how far the string fist stands off the side of the head (0.04 m: clear of hair and a helmet; 0.05 for a hood)
 *            readyCant: the bow's lean while it is held low, nocked or being nocked (52 degrees, the default; a figure with a
 *            wide sleeve may need another so the string at rest stands clear of the bow arm's forearm: check-film-grips says)
 * The figure's fists turn with what they hold from then on (ironFigure.wristFists).
 *
 *   archer.apply(body, ctl) -> state     one frame. body: the pose keys of everything but the arms and the aim: where it
 *            stands or walks or sits ({ x, z, yaw, ... } with a stance's legs, a route's phase and stride, a rider's
 *            seat), and its own life (breath, a shifted foot). `yaw` must be in it: the way the hips face in the world.
 *            ctl: { aim (unit Vector3: the way the arrow will leave), look (Vector3: what the eyes are on), raise 0..1,
 *            draw 0..1, quiver 0..1 (the string hand's way to the quiver), arrow: null | 'hand' | 'string', mesh (the
 *            arrow to place), after (seconds since the release, or null), high (true: an aimed lob) }
 * The solve, each frame, on the body as posed: the chest turns side-on to the target as far as the waist allows (the
 * hips may be walking or sitting somewhere else), the head turns onto the target, the string hand's place at the full
 * draw is beside the jaw on the string side, the arrow's line runs from there along `aim`, and the bow hand is put
 * under that line where a STRAIGHT arm reaches it. Both hands go there by IK, the drawing elbow high and behind. Then
 * the bow, the string and the arrow are laid on the hands as they really are: the string runs from the tips to the
 * fingers, the arrow from the fingers over the bow fist, and nothing floats when an arm cannot reach.
 */
export function createArcher(fig, { hand = 'L', pose, root = null, bow: bowO = {}, arrow: arrowO = {}, quiver = true, open = .12, cant = 18 * D2R, readyCant = 52 * D2R, maxTwist = 1.15, fists = true, cheek = .04, fault = null } = {}) {
  if (!fig?.poseFn && !pose) throw new Error('createArcher needs a rigged figure and how to pose it: { pose: q => ... }');
  const B = hand, D = hand === 'L' ? 'R' : 'L', sD = D === 'R' ? 1 : -1;   // sD: the string side's sign on the body's x axis
  const s0 = fig.baseScale ?? 1, hs = fig.spec?.head?.size ?? [.5, .625, .5], fistH = .11;
  const bow = makeBow({ side: -sD, ...bowO }); fig['hand' + B].add(bow); bow.userData.restQ = new T.Quaternion();
  if (fists) wristFists(fig);
  fig.props.bow = bow;
  const L1 = (fig.armLen ?? .75) * (fig.armJoint ?? .5), L2 = fig.armGripDist ?? .43, armL = L1 + L2;
  // a quiver on the back, its mouth behind the string-side shoulder
  let quiverG = null; const grabLocal = V(sD * .2, (fig.shoulderY ?? .38) + .3, .31);
  if (quiver) {
    // (round 02: one mesh, a geometry and a material every quiver of that colour shares; it was 13 meshes with a material each)
    quiverG = new T.Group(); quiverG.name = 'quiver'; const qc = quiver.colour ?? '#3a2616', qb = quiver.band ?? '#8a6a34'; let qg = GEOS.get('quiver:' + qc + qb);
    if (!qg) { const b = boxes(null), mk = (w, h, d, c, at) => b.add(w, h, d, c, at);
      mk(.15, .52, .11, qc, [0, 0, 0]); mk(.165, .05, .125, qb, [0, .2, 0]); mk(.165, .05, .125, qb, [0, -.2, 0]);
      for (let i = 0; i < 5; i++) { mk(.03, .12, .012, '#f4efe2', [-.045 + i * .0225, .31 + .02 * (i % 2), (i % 3 - 1) * .025]); mk(.012, .12, .03, '#e2dccb', [-.045 + i * .0225, .31 + .02 * (i % 2), (i % 3 - 1) * .025]); }
      qg = b.build().geometry; GEOS.set('quiver:' + qc + qb, qg); }
    { const m = new T.Mesh(qg, sharedMat('quiver', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }))); m.name = 'quiver'; m.castShadow = true; quiverG.add(m); }
    const depth = fig.spec?.torso?.size?.[2] ?? .3;
    quiverG.position.set(sD * .1, (fig.shoulderY ?? .38) - .1, depth / 2 + .115); quiverG.rotation.z = -sD * .3; fig.chest.add(quiverG); fig.props.quiver = quiverG;
  }
  const P = { Sb: V(), Sd: V(), H: V(), Hd: V() }, state = { phase: 'rest' };
  const worldOf = (o, p) => o.localToWorld(p.clone());
  const chestQ = () => fig.chest.getWorldQuaternion(new T.Quaternion());
  const toChest = d => d.clone().applyQuaternion(chestQ().invert()); // a world direction in the chest's frame (IK poles)

  /** One frame. */
  function apply(body, ctl = {}) {
    const { raise = 0, draw = 0, quiver: eq = 0, after = null, mesh = null } = ctl, er = ease(raise), ed = ease(draw);
    const aim = (ctl.aim ?? V(body.yaw !== undefined ? -Math.sin(body.yaw + sD * Math.PI / 2) : 1, 0, body.yaw !== undefined ? -Math.cos(body.yaw + sD * Math.PI / 2) : 0)).clone().normalize();
    const flat = V(aim.x, 0, aim.z).normalize(), elev = Math.asin(clamp(aim.y, -1, 1));
    // ---- the body: the chest side-on to the target as far as the waist turns, the head on the target
    let yaw = body.yaw; if (yaw === undefined) { pose({ ...body, keepIn: true }); yaw = fig.rotation.y; }
    yaw += body.turn ?? 0;
    const sideOn = (B === 'L' ? Math.atan2(flat.z, -flat.x) + open : Math.atan2(-flat.z, flat.x) - open);
    const on = ctl.on ?? Math.max(er, after !== null ? 1 : 0);                     // how far the body has turned to the shot
    // (walking, the rig turns the shoulders against the hips with every stride: taken out again, so the aim is steady over legs that walk)
    const counter = (body.stride ?? 0) > 0 && body.legL === undefined ? Math.sin(body.phase ?? 0) * body.stride * (.18 + .12 * clamp(body.run ?? 0)) : 0;
    const twistAim = clamp(wrap(sideOn - yaw), -maxTwist, maxTwist), twist = lerp(body.twist ?? twistAim * .55, twistAim, on) + (after !== null ? -sD * .05 * (1 - Math.exp(-after / .06)) : 0) - counter * on;
    const lookAt = ctl.look ? vec(ctl.look) : null;
    const facingTo = lookAt ? Math.atan2(-(lookAt.x - (body.x ?? fig.position.x)), -(lookAt.z - (body.z ?? fig.position.z))) : Math.atan2(-flat.x, -flat.z);
    const headYaw = clamp(wrap(facingTo - yaw - twist - counter * on), -1.5, 1.5) * (ctl.head ?? 1) + (body.headYaw ?? 0) * (1 - on);
    const q0 = { ...body, twist, headYaw, headPitch: (body.headPitch ?? 0) + .45 * elev * on - .05 * ed, headRoll: (body.headRoll ?? 0) + sD * .09 * ed,
      lean: (body.lean ?? 0) - .32 * Math.max(0, elev) * on, spine: (body.spine ?? 0) - .2 * Math.max(0, elev) * on, keepIn: true,
      // (a director breathes a figure by scaling its chest 1.5% along its depth; the arms hang on the chest, and near full reach 1% of an arm's
      //  length is 12 degrees of elbow: a walking archer's bow arm read 16 degrees in the film where box figures read 4. No scaling under a draw.)
      breathe: 0 };
    pose(q0); fig.updateMatrixWorld(true);
    const s = fig.scale.y || s0, Sb = fig['arm' + B].getWorldPosition(P.Sb), Sd = fig['arm' + D].getWorldPosition(P.Sd), cq = chestQ();
    const cx = V(1, 0, 0).applyQuaternion(cq), cy = V(0, 1, 0).applyQuaternion(cq), cz = V(0, 0, 1).applyQuaternion(cq);
    // ---- the full draw: the string fist beside the jaw, the arrow's line from its fingers, the bow hand under it on a straight arm
    const anchorFist = worldOf(fig.head, V(sD * (hs[0] / 2 + fistH + cheek), hs[1] * .26, -hs[2] * .16));
    const NA = anchorFist.clone().addScaledVector(aim, fistH * s);                // the fingers at the anchor: where the string is drawn to
    const frame = (a, c) => { const z = a.clone().negate(), x0 = UP.clone().cross(z); if (x0.lengthSq() < 1e-6) x0.copy(cx); x0.normalize(); const y0 = z.clone().cross(x0).normalize(); const y = y0.clone().multiplyScalar(Math.cos(c)).addScaledVector(x0, -sD * Math.sin(c) * (flat.dot(cx) * sD < 0 ? 1 : -1)); const x = y.clone().cross(z).normalize(); return { x, y, z }; };
    const shelf = bow.userData.shelf * s, brace = bow.userData.brace * s;
    const reachB = Math.sqrt(L1 * L1 + L2 * L2 + 2 * L1 * L2 * Math.cos(fault === 'bent-arm' ? 1.0 : .07)) * s;
    const Fa = frame(aim, cant), P0 = NA.clone().addScaledVector(Fa.y, -shelf).sub(Sb), b = P0.dot(aim), c = P0.lengthSq() - reachB * reachB, disc = b * b - c;
    const sAim = disc > 0 ? -b + Math.sqrt(disc) : -b, Haim = NA.clone().addScaledVector(aim, sAim).addScaledVector(Fa.y, -shelf);
    // ---- ready: the bow low ahead of the bow-side hip, canted, the arrow pointing at the ground ahead
    const dReady = cx.clone().multiplyScalar(-sD * .34).addScaledVector(cy, -.72).addScaledVector(cz, -.6).normalize();
    const aReady = cx.clone().multiplyScalar(-sD * .78).addScaledVector(cy, -.42).addScaledVector(cz, -.46).normalize();
    const dAim = Haim.clone().sub(Sb), extAim = dAim.length(); dAim.divideScalar(extAim || 1);
    // (after the release the bow arm stays out for the follow-through: `raise` brings it down again)
    const dirH = slerpDir(dReady, dAim, er), H = Sb.clone().addScaledVector(dirH, lerp(.84 * armL * s, extAim, er));
    const a = slerpDir(aReady, aim, er), Fb = frame(a, lerp(readyCant, cant, er));
    const Nbrace = H.clone().addScaledVector(Fb.y, shelf).addScaledVector(a, -brace);
    // ---- the string hand: on the string, drawing it straight back along the arrow; or up at the quiver; or flown back
    const N = Nbrace.clone().lerp(NA, fault === 'short-draw' ? ed * .45 : ed);
    let G = N.clone().addScaledVector(a, -fistH * s), poleD = a.clone().negate().addScaledVector(UP, .5);
    if (eq > 0) {
      const Qw = worldOf(fig.chest, grabLocal), k = ease(eq);
      G.lerp(Qw, k).addScaledVector(cy, .12 * s * Math.sin(Math.PI * k)).addScaledVector(cx, sD * .1 * s * Math.sin(Math.PI * k));
      poleD.lerp(cx.clone().multiplyScalar(sD * .8).addScaledVector(cy, .7).addScaledVector(cz, .1), k);
    }
    if (after !== null && fault !== 'no-follow') {                                 // the release: the hand flies back along the arrow's line, past the ear
      const back = .3 * s * (1 - Math.exp(-after / .045)), relax = smooth(.25, .7, after);
      G = anchorFist.clone().addScaledVector(aim, -back).addScaledVector(cx, sD * .05 * s * (1 - Math.exp(-after / .05))).addScaledVector(UP, -.1 * s * relax);
    }
    const q1 = { ...q0, ['ik' + B]: [H.x, H.y, H.z], ['ik' + D]: [G.x, G.y, G.z], ['pole' + B]: toChest(V(0, -1, 0).addScaledVector(a, -.2)).toArray(), ['pole' + D]: toChest(poleD.normalize()).toArray() };
    pose(q1); fig.updateMatrixWorld(true);
    const fd = fig.userData.fists?.[D];
    // ---- the bow, the string and the arrow, laid on the hands as they are
    const Hb = fig['hand' + B].getWorldPosition(P.H), Hd = fig['hand' + D].getWorldPosition(P.Hd);
    const onString = eq < .02 && after === null && fault !== 'string-off';
    let Nw = onString ? Hd.clone().addScaledVector(a, fistH * s) : null, Fw = Fb;
    if (onString) for (let i = 0; i < 3; i++) { const dir = Hb.clone().addScaledVector(Fw.y, shelf).sub(Nw); if (dir.length() < .05) break; dir.normalize(); Fw = frame(dir, lerp(readyCant, cant, er)); Nw = Hd.clone().addScaledVector(dir, fistH * s); }
    // the release: the bow tips forward in the hand (20 degrees in 2 frames, back over 10) and the string hums for 3
    const rock = after !== null ? .36 * Math.exp(-after / .3) * (1 - Math.exp(-after / .025)) : 0;
    _m4.makeBasis(Fw.x, Fw.y, Fw.z); _q.setFromRotationMatrix(_m4); if (rock) _q.multiply(_q2.setFromAxisAngle(V(1, 0, 0), -rock));
    fig['hand' + B].getWorldQuaternion(_q2); bow.quaternion.copy(_q2.invert().multiply(_q)); bow.updateMatrixWorld(true);
    const fb = fig.userData.fists?.[B]; if (fb) fb.mesh.quaternion.copy(fig['hand' + B].quaternion).multiply(bow.quaternion).multiply(fb.rest); // the fist turns with the bow
    // the string fist square to the bow and the arrow while it is on the string or flying back from it (a wrist turns: the forearm behind it is
    // rolled by where its elbow is, and a fist rolled with it is a diamond beside the face)
    if (fd) { const k = 1 - ease(eq); if (k > .01) { _m4.makeBasis(Fw.x, Fw.y, Fw.z); const want = fig['fore' + D].getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromRotationMatrix(_m4)).multiply(fd.rest); fd.mesh.quaternion.slerp(want, k); } }
    let nockLocal = null;
    if (Nw) { nockLocal = bow.worldToLocal(Nw.clone()).divideScalar(1); nockLocal.x = 0; nockLocal.z = Math.max(nockLocal.z, bow.userData.brace * .6); }
    else if (after !== null && after < .12) nockLocal = bow.userData.rest.clone().add(V(0, 0, -.035 * Math.exp(-after / .04) * Math.cos(after * 150)));
    if (fault === 'slack-string' && Nw) nockLocal = null;
    const U = bow.userData.set(nockLocal);
    const shelfW = bow.localToWorld(V(0, U.shelf, 0)), nockW = bow.localToWorld(U.nock.clone());
    // the arrow: its tail in the fingers on the string, its shaft over the bow fist; or in the hand on its way from the quiver
    let arrowDir = null;
    if (mesh && ctl.arrow === 'string') { arrowDir = shelfW.clone().sub(nockW).normalize(); const len = mesh.userData.length ?? .98, tail = fault === 'off-string' ? nockW.clone().addScaledVector(arrowDir, .22) : nockW; placeArrow(mesh, tail.clone().addScaledVector(arrowDir, len / 2).add(fault === 'off-hand' ? V(0, .14, 0) : V()), arrowDir); }
    else if (mesh && ctl.arrow === 'hand') {
      const len = mesh.userData.length ?? .98, toShelf = shelfW.clone().sub(Hd).normalize(), inQuiver = quiverG ? V(0, -1, 0).applyQuaternion(quiverG.getWorldQuaternion(new T.Quaternion())) : cy.clone().negate();
      arrowDir = slerpDir(inQuiver, toShelf, 1 - ease(eq)); placeArrow(mesh, Hd.clone().addScaledVector(arrowDir, len / 2 + fistH * s * (1 - ease(eq))), arrowDir);
    }
    Object.assign(state, { aim: a.clone(), nock: nockW, shelf: shelfW, bowHand: Hb.clone(), stringHand: Hd.clone(), anchor: anchorFist, anchorNock: NA, drawLength: nockW.distanceTo(shelfW), raise, draw, quiver: eq, after, arrowDir, frame: Fw, twist, headYaw, q: q1, reach: { short: disc <= 0, sAim } });
    return state;
  }

  /**
   * The bow carried while the archer does something else (gives an order, walks, waits with an arm of his own):
   * archer.carry(q, { tilt }) poses the figure with the pose keys q as they are (no IK) and stands the bow up in the
   * bow hand, its back forward, its top tipped `tilt` (0.35 rad) ahead, the string at rest. A bow left as the hand's
   * grip has it lies along the forearm like a stick.
   */
  function carry(q, { tilt = .35 } = {}) {
    pose({ ...q, keepIn: true }); fig.updateMatrixWorld(true);
    const fq = fig.getWorldQuaternion(new T.Quaternion()), fwd = V(0, 0, -1).applyQuaternion(fq), z = fwd.clone().negate(), y = UP.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(fwd, Math.sin(tilt)).normalize(), x = y.clone().cross(z).normalize(); z.crossVectors(x, y);
    _m4.makeBasis(x, y, z); _q.setFromRotationMatrix(_m4); fig['hand' + B].getWorldQuaternion(_q2); bow.quaternion.copy(_q2.invert().multiply(_q)); bow.userData.set(null);
    const fb = fig.userData.fists?.[B]; if (fb) fb.mesh.quaternion.copy(fig['hand' + B].quaternion).multiply(bow.quaternion).multiply(fb.rest);
    state.phase = 'carry'; return state;
  }

  /**
   * Shots as beats: archer.shots([{ release, target, ... }, ...], { rest }) -> { at(s, body) -> state, list, arrows }.
   *   release   the scene time the string is let go (releaseAt(t) puts it half a frame before a frame)
   *   target    what the arrow lands on: a point, or s => point for something that moves (it is read at the arrival)
   *   speed 52 | time, arc 'low' | 'high'   the flight (flightArc); sink .12: how far the point goes in
   *   beats     { hold: 20, draw: 12, take: false, ... } over SHOT
   *   stick     { part (an Object3D of what is struck, or null: the ground), poseAt: s => (poses it at scene time s),
   *             box: { min, max } (the solid the arrow goes into, in the part's own frame: a board's planks; spread
   *             bodyBox(fig, 'chest') for a figure), sink (m past its surface: 0.035 for a board, 0.1 for a body),
   *             face, inset, maxOff (seatArrow) }: the arrow stays in that part for the rest of the film, its point
   *             IN the solid where the film aimed it on the part as it stands on the arrival. Without `stick` it is in
   *             the ground, standing `plant` (32 degrees) from it
   *   clear     how far from the bow the arrow is before its streak is drawn (0.85 m: never back across the archer; 0.3
   *             for a close shot of the hands, where the arrow itself is out of the picture on the release frame)
   *   then      'lower' (the bow comes down after the follow-through), 'hold' (stays up), or the next shot takes over
   * at(s, body) poses the figure for scene time s on `body` (see apply) and places every arrow of these shots: in the
   * quiver hand, on the string, on its arc with a streak, or in what it struck.
   */
  function shots(specs, { rest = null, fps = FPS, streaks = true } = {}) {
    const f = 1 / fps;
    const list = specs.map((sp, i) => {
      const tm = shotTimes(sp.release, sp.beats ?? {}, fps), mesh = sp.mesh ?? makeWarArrow(arrowO), streak = streaks ? makeArrowStreak() : null;
      if (root) { root.add(mesh); if (streak) root.add(streak); }
      return { ...sp, i, tm, mesh, streak, flight: null, aim: null, stuck: null };
    });
    list.forEach((sh, i) => { const prev = list[i - 1]; if (prev && sh.tm.take < prev.tm.follow + 4 * f - 1e-6) throw new Error(`cineArchery: shot ${i} of ${fig.name} begins ${(prev.tm.follow + 4 * f - sh.tm.take).toFixed(2)} s before the last one's follow-through is over: releases need ${(sh.release - sh.tm.take + (prev.tm.B.follow + 4) * f).toFixed(2)} s between them`); });
    const targetAt = (sh, s) => (typeof sh.target === 'function' ? vec(sh.target(s)) : vec(sh.target));
    /** Solve a shot's flight from where the fingers are at the full draw (the body posed as it will be at the release). */
    function solve(sh, body) {
      let to = targetAt(sh, sh.release + (sh.time ?? .4)), aim = to.clone().sub(vec([body.x ?? fig.position.x, to.y, body.z ?? fig.position.z])).normalize(), fl = null;
      for (let n = 0; n < 3; n++) {
        const st = apply(body, { aim, look: to, raise: 1, draw: 1, arrow: null });
        const len = sh.mesh.userData.length ?? .98, from = st.nock.clone().addScaledVector(st.shelf.clone().sub(st.nock).normalize(), len / 2);
        const flatTo = V(to.x - from.x, 0, to.z - from.z).normalize(), mid = to.clone().addScaledVector(flatTo, -(len / 2 - (sh.sink ?? .12)));
        fl = flightArc({ from, to: mid, release: sh.release, time: sh.time ?? null, speed: sh.speed ?? 52, arc: sh.arc ?? 'low', gravity: sh.gravity ?? 9.8 });
        aim = fl.launch.clone(); to = targetAt(sh, fl.hit);
      }
      sh.flight = fl; sh.aim = aim; sh.to = to;
      return sh;
    }
    /** Where the arrow stays: in the struck part's own frame, taken with that part posed at the arrival. */
    function bake(sh) {
      if (sh.stuck || !sh.flight) return;
      const e = sh.flight.at(sh.flight.hit), pos = e.pos.clone(), dir = e.dir.clone(), len = sh.mesh.userData.length ?? .98;
      const part = sh.stick?.part ?? null;
      if (part && sh.stick.poseAt) {
        // the part as it is ON the arrival (every hit known by now, this one's own answer included), and the film's mark on it as it now stands
        sh.stick.poseAt(sh.flight.hit); const aimed = typeof sh.target === 'function' ? targetAt(sh, sh.flight.hit) : sh.to?.clone() ?? null;
        part.updateWorldMatrix(true, false);
        const seat = seatArrow(part, sh.stick, pos, dir, { len, aimed, sink: sh.stick.sink ?? sh.sink ?? .12 });
        sh.stuck = { part, p: part.worldToLocal(pos.clone()), q: part.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromUnitVectors(NEGZ, dir)), came: e.dir.clone(), ...(seat ?? {}) };
      } else {
        // the ground: an arrow off a low arc comes in 7-12 degrees from flat and reads as one lying on the grass; it stands `plant` (32 degrees) from it, about its point
        const plant = sh.plant ?? 32 * D2R, down = Math.asin(clamp(-dir.y, -1, 1));
        if (plant && down < plant) { const tip = pos.clone().addScaledVector(dir, len / 2), flat = V(dir.x, 0, dir.z).normalize(); dir.copy(flat.multiplyScalar(Math.cos(plant))).addScaledVector(UP, -Math.sin(plant)).normalize(); pos.copy(tip).addScaledVector(dir, -len / 2); }
        sh.stuck = { part: null, p: pos, q: new T.Quaternion().setFromUnitVectors(NEGZ, dir), came: e.dir.clone() };
      }
    }
    /** Every arrow of these shots at scene time s: hidden, on its arc with a streak, or in what it struck. (`nocked`: the shot whose arrow the hands still hold.) */
    function arrowsAt(s, { rate = 1, nocked = null } = {}) {
      const early = fault === 'early' ? 6 * f : 0;
      for (const o of list) {
        if (o === nocked) { if (o.streak) o.streak.visible = false; continue; }
        if (!o.flight || s < o.release - early || fault === 'never') { o.mesh.visible = false; if (o.streak) o.streak.visible = false; continue; }
        const e = o.flight.at(fault === 'slow' ? o.release + (s - o.release) * .2 : s + early);
        if (e.done) {
          if (o.streak) o.streak.visible = false;
          if (fault === 'vanish') { o.mesh.visible = false; continue; }
          bake(o); const u = s - o.flight.hit, qv = u < .28 ? Math.sin(u * 58) * .07 * Math.exp(-u * 10) : 0; // it quivers for a quarter of a second
          o.mesh.visible = true;
          if (o.stuck.part && !shownIn(o.stuck.part)) { o.mesh.visible = false; continue; }
          if (o.stuck.part) { o.stuck.part.updateWorldMatrix(true, false); o.mesh.position.copy(o.stuck.part.localToWorld(o.stuck.p.clone())); o.mesh.quaternion.copy(o.stuck.part.getWorldQuaternion(_q).multiply(o.stuck.q)); }
          else { o.mesh.position.copy(o.stuck.p); o.mesh.quaternion.copy(o.stuck.q); }
          const L = o.mesh.userData.length ?? .98;
          // (it quivers about its point, which is held: about its middle the point wagged 2-3 cm inside the board)
          if (qv) { const tip = o.mesh.position.clone().addScaledVector(_v3.set(0, 0, -1).applyQuaternion(o.mesh.quaternion), L / 2); o.mesh.rotateX(qv); o.mesh.position.copy(tip).addScaledVector(_v3.set(0, 0, -1).applyQuaternion(o.mesh.quaternion), -L / 2); }
          if (fault === 'short') o.mesh.translateZ(.16);
          // the arrival is seen: at 47 m/s an arrow crosses a medium shot between two frames and simply appears in its target. On the arrival frame and
          // the one after, the streak lies behind it along the way it came (fading)
          if (o.streak && u * fps < 2 && rate >= .25) { const k = 1 - u * fps / 2, came = o.stuck.came ?? e.dir, len = Math.min(o.flight.speed / fps, Math.max(0, o.flight.range - (o.clear ?? .85))) * (.45 + .55 * k);
            if (len > .25) { const tail = o.mesh.position.clone().addScaledVector(_v3.set(0, 0, 1).applyQuaternion(o.mesh.quaternion), L / 2); o.streak.visible = true; o.streak.position.copy(tail).addScaledVector(came, -len / 2); o.streak.quaternion.setFromUnitVectors(POSZ, came); o.streak.scale.set(1, 1, len); o.streak.material.opacity = o.streak.userData.opacity * k * clamp((rate - .25) / .5); } }
        } else {
          placeArrow(o.mesh, e.pos, e.dir);
          // (the streak is laid from the bow onward, never back across the archer: on the release frame, when the arrow is one length out, there is none)
          if (o.streak) { const len = Math.min(o.flight.speed * rate / fps, e.pos.distanceTo(o.flight.from) - (o.clear ?? .85)), L = o.mesh.userData.length ?? .98; o.streak.visible = len > .25 && rate >= .25;
            if (o.streak.visible) { const tail = e.pos.clone().addScaledVector(e.dir, -L / 2); o.streak.position.copy(tail).addScaledVector(e.dir, -len / 2); o.streak.quaternion.setFromUnitVectors(POSZ, e.dir); o.streak.scale.set(1, 1, len); o.streak.material.opacity = o.streak.userData.opacity * clamp((rate - .25) / .5); } }
        }
      }
    }
    /** The shot the body is in at scene time s: the first whose recovery has not ended (the next takes over at its own take). */
    const shotAt = s => { let k = list.findIndex((sh, i) => s < (list[i + 1] ? Math.max(sh.tm.follow + 4 * f, Math.min(sh.tm.recover, list[i + 1].tm.take)) : Infinity)); return k < 0 ? list.length - 1 : k; };
    function at(s, body = null, { rate = 1 } = {}) {
      const k = shotAt(s), sh = list[k], tm = sh.tm;
      body ??= sh.bodyAt(s);
      if (!sh.flight) solve(sh, typeof sh.bodyAt === 'function' ? sh.bodyAt(sh.release) : body);
      const next = list[k + 1], started = s >= tm.take, released = s >= sh.release && fault !== 'never';
      const ctl = { aim: sh.aim, look: sh.look ? vec(sh.look) : sh.to, mesh: sh.mesh, arrow: null, after: null };
      const prev = list[k - 1]; if (prev?.flight) { const m = smooth(tm.take - 14 * f, tm.take + 2 * f, s); if (m < 1) { ctl.look = (prev.look ? vec(prev.look) : prev.to).clone().lerp(ctl.look, m); ctl.aim = slerpDir(prev.aim, sh.aim, m); } }
      const early = fault === 'early' ? 6 * f : 0;
      if (!started) Object.assign(ctl, { raise: 0, draw: 0, on: sh.waiting ?? .5 });
      else if (!released) {
        ctl.quiver = tm.taking ? (s < tm.grasp ? easeOut((s - tm.take) / (tm.grasp - tm.take)) : s < tm.nock ? 1 : 1 - ease((s - tm.nock) / (tm.nocked - tm.nock))) : 0;
        ctl.arrow = !tm.taking || s >= tm.nocked ? 'string' : s >= tm.grasp + (tm.nock - tm.grasp) * .5 ? 'hand' : null;
        ctl.raise = clamp((s - tm.raise) / (tm.raised - tm.raise)); ctl.draw = clamp((s - tm.draw) / (tm.anchor - tm.draw)); ctl.on = Math.max(sh.waiting ?? .5, ease(ctl.raise));
        // the hold is alive: the aim breathes a fifth of a degree
        if (s > tm.anchor) { const h = s - tm.anchor; ctl.aim = ctl.aim.clone().applyAxisAngle(UP, .0035 * Math.sin(h * 9 + sh.i)); ctl.aim.y += .003 * Math.sin(h * 7.1 + 1); ctl.aim.normalize(); }
        if (early && s >= sh.release - early) ctl.arrow = null;
      } else {
        // the bow comes down after the follow-through, and is down when the next shot's hand goes for its arrow
        const u = s - sh.release, lowering = sh.then === 'hold' ? 0 : smooth(tm.follow, next ? Math.max(tm.follow + 4 * f, Math.min(tm.recover, next.tm.take)) : tm.recover, s);
        Object.assign(ctl, { raise: 1 - lowering, draw: 0, after: lowering > .999 ? null : u, on: 1 - .5 * lowering });
      }
      const st = apply(body, ctl);
      const held = !released && !(early && s >= sh.release - early);
      if (held && !ctl.arrow) sh.mesh.visible = false;
      arrowsAt(s, { rate, nocked: held ? sh : null });
      st.shot = sh; st.phase = !started ? 'rest' : released ? (s < tm.follow ? 'follow' : 'recover') : s < tm.nocked ? (s < tm.grasp ? 'take' : 'nock') : s < tm.raise ? 'set' : s < tm.anchor ? (s < tm.draw ? 'raise' : 'draw') : 'hold';
      st.released = released; st.k = k;
      return st;
    }
    const hideArrows = () => { for (const o of list) { o.mesh.visible = false; if (o.streak) o.streak.visible = false; } };
    /** Solve every flight and where every arrow stays, ahead (so a frame drawn in any order finds them): call once, when every target can be posed. */
    const solveAll = () => { for (const sh of list) { if (!sh.flight) solve(sh, sh.bodyAt ? sh.bodyAt(sh.release) : null); bake(sh); } return seq; };
    const seq = { at, arrowsAt, shotAt, list, solve, bake, solveAll, hideArrows, archer: api };
    return seq;
  }

  /**
   * The same shot behind cineArcherShot.archerShot: pass archer.shooter() as its `shooter` option and the camera
   * sequence (the lens going in on the draw, the release again in slow motion, the pull-out, the arrival) is played by
   * this archer: a straight bow arm on any figure, either hand, an arrow of the reference's size. It returns what
   * drawAndLoose returns. o.body: the archer's body keys (default: the `base` archerShot hands over).
   */
  function shooter(o = {}) {
    return ({ base = {}, target, release, draw = .6, raise = .45, hold = 10 / 30, time = null, speed = 55, fps = FPS }) => {
      const beats = { hold: Math.round(hold * fps), draw: Math.round(draw * fps), raise: Math.round(Math.min(raise, .3) * fps), overlap: 2, take: false, set: 2, ...(o.beats ?? {}) };
      // (the string is let go half a frame before the frame the sequence calls the release, and the arrow still lands on its cue: that frame then shows
      //  the arrow a length out and the string forward, as the reference's release frame does; on the frame itself it would be both at once)
      const half = .5 / fps, bodyAt = o.body ?? (() => base), seq = shots([{ release: release - half, target, time: time ? time + half : null, speed, beats, then: o.then ?? 'hold', stick: o.stick, sink: o.sink, clear: o.clear }], { fps });
      const sh = seq.list[0]; seq.solve(sh, bodyAt(release));
      const st = apply(bodyAt(release), { aim: sh.aim, look: sh.to, raise: 1, draw: 1 });
      const solve = { anchor: st.anchorNock.clone(), d: sh.aim.clone(), bowHand: st.bowHand.clone(), L: { err: 0 }, R1: { err: 0 } };
      return { at: (s, rate = 1) => { const r = seq.at(s, bodyAt(s), { rate }); return { q: r.q, arrow: sh.flight.at(s), drawn: r.draw, released: r.released }; },
        flight: sh.flight, solve, times: { raise: sh.tm.raise, draw: sh.tm.draw, anchor: sh.tm.anchor, release: sh.release, hit: sh.flight.hit }, arrow: sh.mesh, streak: sh.streak, length: sh.mesh.userData.length, shots: seq, hands: { string: fig['hand' + D], bow: fig['hand' + B] } };
    };
  }
  const api = { fig, hand: B, stringHand: D, bow, quiver: quiverG, apply, carry, shots, shooter, state, get fault() { return fault; }, set fault(v) { fault = v; } };
  return api;
}

// ------------------------------------------------------------------ an arrow IN what it hit
// (round 01's review, B3: arrows fixed where their flight ended hung under a shield's rim, stopped short of a board in the air, came out of its
//  back or lay along it. The flight is solved against a body that then answers the hit; what is drawn is the body as it is on the arrival.)
const AX = ['x', 'y', 'z'];
/** The face of a box an arrow goes in by: `face` ([x, y, z], its outward normal in the part's frame) or, for a slab (a board: one side under a
 *  third of the others), the broad face it comes at; else the face square to the way it flies. -> { axis 0..2, sign -1 | 1 } */
function faceOf(box, dl, face = null) {
  if (face) { const axis = [0, 1, 2].reduce((a, i) => (Math.abs(face[i]) > Math.abs(face[a]) ? i : a), 0); return { axis, sign: Math.sign(face[axis]) || 1 }; }
  const size = [0, 1, 2].map(i => box.max[i] - box.min[i]), thin = [0, 1, 2].reduce((a, i) => (size[i] < size[a] ? i : a), 0), slab = [0, 1, 2].every(i => i === thin || size[thin] < .34 * size[i]);
  const d = dl.toArray(), axis = slab ? thin : [0, 1, 2].reduce((a, i) => (Math.abs(d[i]) > Math.abs(d[a]) ? i : a), 0);
  return { axis, sign: d[axis] > 0 ? -1 : 1 };
}
/**
 * Seat an arrow in a part (cineArchery's own bake calls it; a film that sticks an arrow by hand can too):
 * seatArrow(part, { box, face, inset = .05, maxOff = 40 degrees }, pos, dir, { len, aimed, sink }) moves `pos` (the
 * arrow's middle, world) and `dir` (the way its nose points, world) in place and returns { box, face, turned, moved }.
 *   box     { min: [x, y, z], max: [x, y, z] }: the solid, in the part's own frame (a board's planks; bodyBox(fig, 'chest'))
 *   aimed   the film's mark on the part as it now stands (world), else the arrow's own line is taken
 * The arrow goes in by the face it comes at, where it was aimed, moved to `inset` inside that face's outline if the mark
 * is outside it; it is turned toward square if it comes at more than `maxOff` from it (an arrow lying along a board is
 * not in it); its point ends `sink` past the surface, measured square to it, and never nearer the back of the solid
 * than 1 cm. Without a box it is left where its flight ended (and arrowSeat, the audit, cannot say where it is).
 */
export function seatArrow(part, { box = null, face = null, inset = .05, maxOff = 40 * D2R } = {}, pos, dir, { len = .98, aimed = null, sink = .12 } = {}) {
  if (!box) return null;
  part.updateWorldMatrix(true, false);
  const sc = part.getWorldScale(V()).x || 1, inv = new T.Matrix4().copy(part.matrixWorld).invert();
  const dl = dir.clone().transformDirection(inv), f = faceOf(box, dl, face), n = V().setComponent(f.axis, f.sign);          // n: the face's outward normal
  let cos = -dl.dot(n), turned = 0;
  if (cos < Math.cos(maxOff)) { const across = dl.clone().addScaledVector(n, cos); if (across.lengthSq() < 1e-9) across.set(0, 0, 0).setComponent((f.axis + 1) % 3, 1); across.normalize();
    turned = Math.acos(clamp(cos, -1, 1)) - maxOff; dl.copy(n).multiplyScalar(-Math.cos(maxOff)).addScaledVector(across, Math.sin(maxOff)); cos = Math.cos(maxOff); }
  // where it goes in: the mark (or the arrow's own point), carried along the arrow's way onto the face
  const from = (aimed ? aimed.clone() : pos.clone().addScaledVector(dir, len / 2)).applyMatrix4(inv), surface = f.sign < 0 ? box.min[f.axis] : box.max[f.axis];
  const at = from.clone().addScaledVector(dl, (surface - from.getComponent(f.axis)) / dl.getComponent(f.axis)), was = at.clone();
  for (const i of [0, 1, 2]) { if (i === f.axis) continue; let lo = box.min[i] + inset / sc, hi = box.max[i] - inset / sc; if (lo > hi) lo = hi = (box.min[i] + box.max[i]) / 2; at.setComponent(i, clamp(at.getComponent(i), lo, hi)); }
  const thick = (box.max[f.axis] - box.min[f.axis]) * sc, deep = Math.min(sink, Math.max(.01, thick - .01));
  const tip = at.clone().addScaledVector(dl, deep / sc / cos).applyMatrix4(part.matrixWorld);
  dir.copy(dl).transformDirection(part.matrixWorld); pos.copy(tip).addScaledVector(dir, -len / 2);
  return { box, face: f, turned, moved: at.distanceTo(was) * sc };
}
/**
 * Where a stuck arrow's point is in what it is said to be in, read from the arrow as it is drawn now:
 * arrowSeat(shot) -> null (it is in the ground, or its part has no box) | { depth (m past the surface it went in by,
 * square to it; negative: short of it, in the air), thickness (m: the solid along that way), inside (m inside that
 * face's outline; negative: outside it), off (degrees from square) }. The audit's `not-in-target` is this.
 */
export function arrowSeat(sh) {
  const st = sh.stuck; if (!st?.part || !st.box) return null;
  const part = st.part, mesh = sh.mesh, len = mesh.userData.length ?? .98; part.updateWorldMatrix(true, false); mesh.updateWorldMatrix(true, false);
  const sc = part.getWorldScale(V()).x || 1, tip = part.worldToLocal(mesh.localToWorld(V(0, 0, -len / 2))), tail = part.worldToLocal(mesh.localToWorld(V(0, 0, len / 2))), d = tip.clone().sub(tail).normalize();
  const { axis, sign } = st.face, min = st.box.min, max = st.box.max, t = tip.toArray(), others = [0, 1, 2].filter(i => i !== axis);
  const depth = (sign < 0 ? t[axis] - min[axis] : max[axis] - t[axis]) * sc;
  return { depth, thickness: (max[axis] - min[axis]) * sc, inside: Math.min(...others.map(i => Math.min(t[i] - min[i], max[i] - t[i]))) * sc, off: Math.acos(clamp(-sign * d.getComponent(axis), -1, 1)) / D2R, face: AX[axis] };
}
/**
 * The solid an arrow goes into for a part of a rigged figure (ironFigure.js makeFigure, the cast kit's person()), in
 * that part's own frame: bodyBox(fig, 'chest' | 'hips' | 'head' | 'armL' | 'armR' | 'legL' | 'legR', { armour }) ->
 * { part, box } to spread into a shot's `stick`. armour: what is worn over its front (a breastplate stands 0.035 m proud).
 */
export function bodyBox(fig, name, { armour = 0 } = {}) {
  const sp = fig.spec, To = sp.torso.size, waist = sp.torso.waist ?? .35, lift = sp.torso.lift ?? 0, fwd = sp.torso.forward ?? 0, A = sp.arm.size, Lg = sp.leg.size, H = sp.head.size ?? [.5, .625, .5];
  const aj = fig.armJoint ?? .5, lj = fig.legJoint ?? .5, B = (part, min, max) => ({ part, box: { min: [min[0], min[1], min[2] - armour], max } });
  if (name === 'chest') return B(fig.chest, [-To[0] / 2, 0, -To[2] / 2], [To[0] / 2, To[1] * (1 - waist), To[2] / 2]);
  if (name === 'hips') return B(fig.hips, [-To[0] / 2, lift, fwd - To[2] / 2], [To[0] / 2, lift + To[1] * waist, fwd + To[2] / 2]);
  if (name === 'head') return B(fig.head, [-H[0] / 2, 0, -H[2] / 2], [H[0] / 2, H[1], H[2] / 2]);
  if (name === 'armL' || name === 'armR') return B(fig[name], [-A[0] / 2, -A[1] * aj, -A[2] / 2], [A[0] / 2, 0, A[2] / 2]);
  if (name === 'legL' || name === 'legR') return B(fig[name], [-Lg[0] / 2, -Lg[1] * lj, -Lg[2] / 2], [Lg[0] / 2, 0, Lg[2] / 2]);
  throw new Error(`bodyBox: no part "${name}" (chest, hips, head, armL, armR, legL, legR)`);
}

/**
 * Solve the flights of many archers' shots in the order they are loosed, then where each arrow stays:
 * solveShots([seq, seq, ...]) (each from archer.shots). A shot's `onSolved(shot)` is called as soon as its flight is
 * known (shot.flight.hit is the arrival): a film adds the hit to its target's list there, so the target's pose at a
 * later arrival already holds this one's stagger. Call it once, when every target can be posed at any time.
 */
export function solveShots(seqs) {
  const all = seqs.flatMap(q => q.list.map(sh => ({ q, sh }))).sort((a, b) => a.sh.release - b.sh.release);
  for (const { q, sh } of all) { if (!sh.flight) q.solve(sh, sh.bodyAt ? sh.bodyAt(sh.release) : null); sh.onSolved?.(sh); }
  for (const { q, sh } of all) q.bake(sh);
  return all.map(a => a.sh);
}

// ------------------------------------------------------------------ a rank
/**
 * When each archer of a rank looses after an order (and when each began to draw before it): nobody together.
 * rankOrder(n, { order, react: [.2, .5], apart: 1, holds: [8, 26], seed, since }) -> [{ release, beats: { hold, set, nock } }] for
 * archer.shots: releases `react` seconds after the order (the reference: three releases inside 6 frames, none together;
 * neighbours 2-7 frames apart), at least `apart` frames from every other, each archer having reached the full draw at
 * a moment of his own (holds of 8-26 frames), so on any frame before the order the rank is at a dozen different
 * moments of the cycle.
 */
export function rankOrder(n, { order = 0, react = [.2, .5], apart = 1, holds = [8, 26], seed = 1, fps = FPS, since = null } = {}) {
  const out = [], used = new Set();
  for (let i = 0; i < n; i++) {
    let fr = Math.round((react[0] + (react[1] - react[0]) * hash(i, seed)) * fps), tries = 0;
    while ([...used].some(u => Math.abs(u - fr) < apart) && tries++ < 40) fr = fr + 1 > react[1] * fps ? Math.round(react[0] * fps) : fr + 1;
    used.add(fr);
    out.push({ release: releaseAt(order + fr / fps, fps), beats: { hold: Math.round(holds[0] + (holds[1] - holds[0]) * hash(i, seed + 7)) + fr - Math.round(react[0] * fps) } });
  }
  // since (round 02): the scene time the rank is first seen. With holds of 8-26 frames a rank seen two seconds before the order stood in one pose
  // for the first of them and then went through the cycle as two blocks (round 01's review, M2). The cycle is spread over the whole wait instead:
  // a quarter are at the full draw from the first frame (their holds breathe), a third are at the quiver in the first frames and nock at their own
  // pace, the rest stand nocked with the bow low; they raise one after another, slowly at first, so no more than about four in ten are in one
  // phase at any moment until the last second, and all are at the full draw when the order comes. Nobody is at rest for ten frames.
  if (since !== null && order - since > 1.2) {
    const who = [...out.keys()].sort((a, b) => hash(a, seed + 13) - hash(b, seed + 13)), nA = Math.floor(n / 4), nC = Math.floor(n / 3), m = n - nA, f = 1 / fps, UP = SHOT.raise + SHOT.draw - SHOT.overlap;
    who.forEach((i, r) => {
      const o = out[i], beats = {}; let raise;
      if (r < nA) raise = since - (UP + 2 + 3 * r) * f;
      else {
        const k = r - nA, c = k - (m - nC); raise = lerp(since + .45, order - .4, (m > 1 ? k / (m - 1) : 1) ** .6);
        if (c >= 0) { const nock = c ? 12 + 4 * c : SHOT.nock, take = since + (3 * c - 4) * f; beats.nock = nock; beats.set = Math.max(SHOT.set, Math.round((raise - take) * fps) - (SHOT.take + SHOT.grasp + nock)); }
        else beats.set = Math.max(SHOT.set, Math.round((raise - since) * fps) + 6 + 2 * k);
      }
      beats.hold = Math.max(8, Math.round((o.release - raise) * fps) - UP); o.beats = beats;
    });
  }
  return out;
}

// ------------------------------------------------------------------ what is struck
/**
 * What a struck body does, as pose keys to add to its own (cineActing.addPose) and a step to add to its place:
 * stagger(hits, s, { mass = 1, facing }) -> { lean, twist, spine, headPitch, tilt, push: [dx, dz] }.
 *   hits    [{ t (scene time of the arrival), dir: [x, z] (the way the arrow flies), w = 1 (how hard), side = 0 (-1..1:
 *           where across the body it lands: it turns the shoulders) }]
 *   mass    the body's weight against a soldier's (1): a champion of 3 rocks a third as far
 *   facing  the body's yaw (so a hit from the front rocks it back and one from behind pitches it forward)
 * On the hit frame the chest is already going back (the first frame holds a third of it, the second all: the
 * reference's men rock back 10 degrees, fight 10:13.1), the head snaps the other way, and it comes back over 12
 * frames; each hit leaves the body a little further along the arrow's way (0.07 m for a soldier), for good.
 */
export function stagger(hits, s, { mass = 1, facing = 0 } = {}) {
  const out = { lean: 0, twist: 0, spine: 0, headPitch: 0, tilt: 0, push: [0, 0] };
  const fx = -Math.sin(facing), fz = -Math.cos(facing);
  for (const h of hits) {
    const u = s - h.t; if (u < 0) continue;
    const w = (h.w ?? 1) / mass, env = Math.exp(-u / .16) * (1 - Math.exp(-(u + .012) / .014)), front = -(h.dir[0] * fx + h.dir[1] * fz); // 1: struck from the front
    out.lean -= .24 * w * env * front; out.spine -= .1 * w * env * front; out.headPitch -= .3 * w * Math.exp(-u / .1) * Math.sin(Math.min(Math.PI, u * 26)) * front;
    out.twist += .22 * w * env * (h.side ?? 0); out.tilt += .05 * w * env * (h.side ?? 0);
    const step = .07 * w * (1 - Math.exp(-(u + .01) / .09)); out.push[0] += h.dir[0] * step; out.push[1] += h.dir[1] * step;
  }
  return out;
}

/**
 * A heavy target that takes many arrows: it keeps coming with them in it, slower with each, goes down on its knees
 * and then onto its face. woundedAdvance({ from, to, speed, start, hits, mass, slow, kneel, fall }) ->
 * { at(s) -> { x, z, yaw, speed (m/s now), wounds (hits so far), kneel 0..1, fall 0..1, down }, keys, kneelAt, fallAt }.
 *   from, to   [x, z]: the line it walks; speed (m/s) from `start`
 *   hits       [{ t, w }]: each takes `slow` (0.11 for w = 1, divided by mass) off its pace, for good
 *   kneel      the count of hits at which it goes to its knees (default: two before the last); fall: at which it falls
 *              (default: the last). Give a time instead with kneelAt / fallAt.
 * `keys` are route keys ([t, x, z]) of the same walk, for cineGait.route: the legs then come from the ground covered.
 */
export function woundedAdvance({ from, to, speed = 1.6, start = 0, hits = [], mass = 3, slow = .33, kneel = null, fall = null, kneelAt = null, fallAt = null, kneelFrames = 9, fallFrames = 14, fps = FPS } = {}) {
  const H = [...hits].sort((a, b) => a.t - b.t), L = Math.hypot(to[0] - from[0], to[1] - from[1]), ux = (to[0] - from[0]) / L, uz = (to[1] - from[1]) / L;
  const iFall = fall ?? H.length, iKneel = kneel ?? Math.max(1, H.length - 2);
  const tKneel = kneelAt ?? (H[iKneel - 1]?.t ?? Infinity), tFall = fallAt ?? (H[iFall - 1]?.t ?? Infinity);
  const paceAfter = n => Math.max(.12, 1 - H.slice(0, n).reduce((a, h) => a + slow * (h.w ?? 1) / mass, 0));
  // distance covered: piecewise, each hit also stops it dead for 3 frames (the body takes the blow) before it leans in again
  const segs = []; let t = start, d = 0;
  for (let i = 0; i <= H.length; i++) { const t1 = Math.min(i < H.length ? H[i].t : Infinity, tKneel), v = speed * paceAfter(i); segs.push({ t, d, v, t1 }); if (!(t1 < Infinity) || t1 >= tKneel) break; d += v * Math.max(0, t1 - t); t = t1; }
  const dist = s => { let g = segs[0]; for (const x of segs) if (s >= x.t) g = x; const u = Math.min(s, g.t1) - g.t, stall = g !== segs[0] ? .1 * (1 - Math.exp(-Math.max(0, u) / .12)) * g.v : 0; return Math.min(L, g.d + Math.max(0, u) * g.v - stall); };
  const at = s => { const dd = dist(Math.max(start, s)), n = H.filter(h => h.t <= s).length; let g = segs[0]; for (const x of segs) if (s >= x.t) g = x;
    return { x: from[0] + ux * dd, z: from[1] + uz * dd, yaw: Math.atan2(-ux, -uz), speed: s >= tKneel ? 0 : g.v, wounds: n, pace: paceAfter(n), kneel: clamp((s - tKneel) * fps / kneelFrames), fall: clamp((s - tFall) * fps / fallFrames), down: s >= tFall + fallFrames / fps }; };
  const keys = []; for (const g of segs) { keys.push([g.t, from[0] + ux * g.d, from[1] + uz * g.d]); } { const e = dist(tKneel < Infinity ? tKneel : start + 60); keys.push([tKneel < Infinity ? tKneel : start + 60, from[0] + ux * e, from[1] + uz * e]); }
  return { at, keys, kneelAt: tKneel, fallAt: tFall, length: L };
}

/**
 * A body going down, as pose keys over a standing figure's own: fallForward(kneel, fall, fig) -> keys.
 * kneel 0..1: onto both knees (the hips come down as the legs fold, the soles on the ground until the knees are; the
 * shins then lie level ON it; the chest sags, the head drops); fall 0..1: from the
 * knees forward onto the face (the body turns about the knees, the knees open as it goes, the arms give).
 */
export function fallForward(kneel, fall, fig) {
  const k = easeIn(kneel), f = ease(fall), len = fig?.legLen ?? .75, jt = fig?.legJoint ?? .5, up = len * jt, lo = len * (1 - jt), s = fig?.baseScale ?? 1, depth = fig?.spec?.torso?.size?.[2] ?? .3, thick = (fig?.spec?.leg?.size?.[2] ?? .24) / 2;
  // the thighs tip a little apart and the knees fold until the shins lie level behind them
  const legL = .05 * k + .12 * k * (1 - f), legR = .05 * k - .1 * k * (1 - f), kneeL = (Math.PI / 2 + .17) * k * (1 - f), kneeR = (Math.PI / 2 - .05) * k * (1 - f);
  // the hips come down as far as the folding legs let them: the soles stay on the ground until the knees are on it, and a shin that lies level lies ON it.
  // (Round 02: a drop of a whole shin's length put the knee joints at the ground and the ankles 9 cm under it: check-film-solids, the archery test's knee.)
  const low = (leg, knee) => { const kneeY = -up * Math.cos(leg), fold = knee - leg; return Math.min(kneeY - lo * Math.cos(fold), kneeY - thick * clamp(fold / (Math.PI / 2))); };
  const crouch = Math.max(0, len + Math.min(low(legL, kneeL), low(legR, kneeR))) * s * (1 - .15 * f);
  return { legL, legR, kneeL, kneeR, crouch, fly: f * Math.PI / 2, yLift: depth / 2 * s * f,
    lean: .28 * k * (1 - f), spine: .22 * k * (1 - f), headPitch: -.35 * k * (1 - f) + .2 * f, ankles: undefined };
}

/**
 * A body felled onto its back, as pose keys over its own: fallBackward(k, fig) -> keys (k 0..1). It goes over like a
 * tree about its heels, the knees giving on the way, the arms thrown out, and at 1 lies as poseFigure's lie: 'back'
 * does. What is stuck in its chest stands up out of it. Add `y` (the ground's height) to yLift.
 */
export function fallBackward(k, fig) {
  const e = easeIn(k), s = fig?.baseScale ?? 1, depth = fig?.spec?.torso?.size?.[2] ?? .3, a = e * Math.PI / 2, buckle = Math.sin(Math.PI * clamp(k)) ;
  if (k >= 1) return { lie: 'back', legL: .08, legR: -.05, kneeL: .12, kneeR: .3, armL: [-.25, -.9], armR: [-.2, .8], elbowL: .35, elbowR: .5, headPitch: .12, yLift: 0, down: true };
  return { fly: -a, yLift: depth / 2 * s * Math.sin(a), legL: .1 * buckle, legR: .28 * buckle, kneeL: .5 * buckle, kneeR: .8 * buckle, lean: -.1 * buckle, spine: -.12 * buckle,
    armL: [.5 * buckle - .25 * e, -.5 - .4 * e], armR: [.7 * buckle - .2 * e, .45 + .35 * e], elbowL: .5 * buckle + .3, elbowR: .4 * buckle + .4, headPitch: .25 * buckle + .12 * e };
}

// ------------------------------------------------------------------ the audit (film/scripts/check-film-archery.mjs)
/** The limits of the audit, each from the reference or from the body (REFERENCE.md; ARCHERY.md "Check it"). */
export const ARCHERY_LIMITS = {
  onString: .05,      // m: the arrow's tail from the string's own corner while it is nocked
  onHand: .075,       // m: the shaft's line from the bow fist's middle, less the fist's half and the shaft's (it lies ON the fist)
  fingers: .16,       // m: the string's corner from the middle of the string fist (it is in the fingers: the fist's front)
  bowArm: 15,         // degrees: the bow arm's elbow at the full draw (the reference: straight; BODY_ACTING "Arms": within 10-15)
  face: .14,          // m: the string fist's nearest face from the head's box at the full draw (beside the jaw)
  ahead: .04,         // m: ... and its middle no further ahead of the face's own plane than this (the reference: the hand under the eye, behind the face's front)
  drawElbow: 55,      // degrees: the drawing arm is folded at least this much at the full draw
  elbowBehind: .12,   // m: the drawing elbow is at least this far behind the string hand, along the arrow
  elbowLow: .22,      // m: ... and no lower than this under the string hand
  back: .12,          // m: the string hand travels this far back in the 3 frames after the release (pillager f1668)
  armStays: .2,       // m: the bow hand stays within this of its place for 8 frames after the release
  speed: [38, 95],    // m/s: a war bow's arrow (45-60), a lobbed heavy one down to 38, a crossbow's bolt up to 90
  early: .35,         // m: an arrow this far off the string before its release has left early
  unison: 5,          // frames: a rank whose releases all fall inside fewer frames than this looses "together" (the reference: a ripple over a third of a second); so does one with more than a third on one frame
  stays: 1.0,         // s after the arrival the arrow must still be where it struck (and to the end of the shot)
  moved: .3,          // m: how far a stuck arrow may be from where it struck, in the struck part's frame
  answer: .035,       // m: the struck body's chest or head moves this far within 4 frames of the arrival
  sink: [.02, .12],   // m: a stuck arrow's point past the surface it went in by, square to it (the reference: buried to the shaft, fight 10:13.0)
  through: .005,      // m: ... and at least this far short of the solid's back (an arrow's point out of the back of a board is through it)
  outline: .02,       // m: ... and at least this far inside the outline of the face it went in by (an arrow beyond a board's end hangs in the air)
  square: 42,         // degrees: ... and no further from square to that face than this (an arrow lying along a board is not in it)
  earlyAnswer: .03,   // m: chest or head off the path they were on in the two frames BEFORE the arrival, over what they were off it four frames earlier
};
const elbowDeg = (fig, side) => { const S = fig['arm' + side].getWorldPosition(V()), E = fig['fore' + side].getWorldPosition(V()), W = fig['hand' + side].getWorldPosition(V()); return { deg: E.clone().sub(S).angleTo(W.clone().sub(E)) / D2R, S, E, W }; };
const boxDist = (obj, half, centre, p) => { const q = obj.worldToLocal(p.clone()).sub(centre); return Math.hypot(Math.max(0, Math.abs(q.x) - half[0]), Math.max(0, Math.abs(q.y) - half[1]), Math.max(0, Math.abs(q.z) - half[2])); };
/**
 * What a viewer would name on a paused frame: auditArchery({ render, shots, ranks, fps, limits }) -> [{ kind, who, t, text }].
 *   render   t => draws (or just poses) the film at time t; awaited
 *   shots    [{ who (a name), archer (createArcher's), shot (an entry of archer.shots(...).list), clock (film time -> scene
 *            time, default the same; give the inverse too as `film`: scene -> film time), target: { fig | part, name },
 *            until (film time the arrow must still be seen to: the end of its shot) }]
 *   ranks    [[names...]]: archers who shoot as one rank (for `in-unison`)
 * Kinds: off-string, off-hand, string-off-fingers, slack-string, bent-bow-arm, no-anchor, loose-elbow, no-follow-through,
 * bow-arm-drops, early-arrow, never-leaves, slow-arrow, in-unison, vanished-arrow, no-answer, not-in-target (a shot whose
 * `stick` has a `box`), answers-early. An archer who is not drawn on a frame (not in that shot) is not read on it.
 */
export async function auditArchery({ render, shots = [], ranks = [], fps = FPS, limits = {} } = {}) {
  const L = { ...ARCHERY_LIMITS, ...limits }, f = 1 / fps, found = [], note = (kind, who, t, text) => found.push({ kind, who, t: +t.toFixed(3), text });
  const grid = t => Math.round(t * fps) / fps;
  for (const S of shots) {
    const { who, archer, shot: sh } = S, fig = archer.fig, film = S.film ?? (s => s), tm = sh.tm, Bh = archer.hand, Dh = archer.stringHand, mesh = sh.mesh;
    const hs = fig.spec?.head?.size ?? [.5, .625, .5], sc = fig.baseScale ?? 1, len = mesh.userData.length ?? .98;
    const tailOf = () => mesh.localToWorld(V(0, 0, len / 2)), noseDir = () => V(0, 0, -1).applyQuaternion(mesh.getWorldQuaternion(new T.Quaternion()));
    const bowU = () => archer.bow.userData, nockW = () => archer.bow.localToWorld(bowU().nock.clone());
    // ---- nocked: from the nock to the release, every frame
    const seen = { off: null, hand: null, fingers: null, slack: null, early: null };
    const t0 = grid(film(tm.nocked)) + f, tRel = film(sh.release), lastOn = Math.ceil(tRel * fps - 1e-6) / fps - f;
    for (let t = t0; t <= lastOn + 1e-6; t += f) {
      await render(t); if (!shownIn(fig)) continue; fig.updateMatrixWorld(true);
      const n = nockW(), tail = tailOf(), dTail = mesh.visible ? tail.distanceTo(n) : Infinity;
      if (!mesh.visible || dTail > L.early) { seen.early ??= [t, mesh.visible ? dTail : null]; continue; }
      if (dTail > L.onString) seen.off ??= [t, dTail];
      const fistB = fig['hand' + Bh].getWorldPosition(V()), d = noseDir(), rel = fistB.clone().sub(tail), perp = rel.clone().addScaledVector(d, -rel.dot(d)).length() - .11 * sc - .02;
      if (perp > L.onHand || rel.dot(d) < 0 || rel.dot(d) > len + .05) seen.hand ??= [t, perp];
      const drawn = n.distanceTo(archer.bow.localToWorld(bowU().rest.clone()));
      if (drawn > .06 && n.distanceTo(fig['hand' + Dh].getWorldPosition(V())) > L.fingers) seen.fingers ??= [t, n.distanceTo(fig['hand' + Dh].getWorldPosition(V()))];
      if (t >= grid(film(tm.anchor)) && drawn < .2) seen.slack ??= [t, drawn];
    }
    if (seen.early) note(seen.early[1] === null ? 'early-arrow' : 'early-arrow', who, seen.early[0], seen.early[1] === null ? `the arrow is not on the string ${(Math.round((tRel - seen.early[0]) * fps))} frame(s) before the release (it must be nocked from ${film(tm.nocked).toFixed(2)} s)` : `the arrow is ${seen.early[1].toFixed(2)} m off the string ${Math.round((tRel - seen.early[0]) * fps)} frame(s) before the release at ${tRel.toFixed(2)} s: it leaves early`);
    if (seen.off) note('off-string', who, seen.off[0], `the arrow's tail is ${(seen.off[1] * 100).toFixed(0)} cm from the string's corner (it is nocked: at most ${L.onString * 100} cm)`);
    if (seen.hand) note('off-hand', who, seen.hand[0], `the arrow does not lie on the bow hand (its shaft passes ${(seen.hand[1] * 100).toFixed(0)} cm clear of the fist; at most ${L.onHand * 100} cm)`);
    if (seen.fingers) note('string-off-fingers', who, seen.fingers[0], `the string's corner is ${(seen.fingers[1] * 100).toFixed(0)} cm from the string hand while it is being drawn (it is in the fingers: at most ${L.fingers * 100} cm)`);
    if (seen.slack) note('slack-string', who, seen.slack[0], `at the full draw the string is ${(seen.slack[1] * 100).toFixed(0)} cm back from its rest: it is not drawn (two straight runs from the tips to the fingers)`);
    // ---- the full draw: the last frame before the release
    await render(lastOn); fig.updateMatrixWorld(true);
    const drawnHere = shownIn(fig);
    const eb = elbowDeg(fig, Bh), ed = elbowDeg(fig, Dh), aimD = mesh.visible ? noseDir() : archer.state.aim, tailOn = tailOf();
    if (drawnHere && eb.deg > L.bowArm) note('bent-bow-arm', who, lastOn, `the bow arm's elbow is bent ${eb.deg.toFixed(0)} degrees at the full draw (straight: at most ${L.bowArm})`);
    const face = boxDist(fig.head, [hs[0] / 2, hs[1] / 2, hs[2] / 2], V(0, hs[1] / 2, 0), ed.W) * 1 - .11 * sc, ahead = (-fig.head.worldToLocal(ed.W.clone()).z - hs[2] / 2) * sc;
    if (drawnHere && (face > L.face || ahead > L.ahead)) note('no-anchor', who, lastOn, `at the full draw the string hand is ${(Math.max(0, face) * 100).toFixed(0)} cm from the face and ${(ahead * 100).toFixed(0)} cm ahead of it (it comes back beside the jaw: at most ${L.face * 100} cm off, and not more than ${L.ahead * 100} cm ahead of the face)`);
    const behind = ed.W.clone().sub(ed.E).dot(aimD), low = ed.W.y - ed.E.y;
    if (drawnHere && (ed.deg < L.drawElbow || behind < L.elbowBehind || low > L.elbowLow)) note('loose-elbow', who, lastOn, `the drawing arm at the full draw: folded ${ed.deg.toFixed(0)} degrees (at least ${L.drawElbow}), the elbow ${(behind * 100).toFixed(0)} cm behind the hand (at least ${L.elbowBehind * 100}) and ${(low * 100).toFixed(0)} cm under it (at most ${L.elbowLow * 100})`);
    // ---- the release and the follow-through
    // (both hands are read from their own shoulders: an archer who walks carries them along)
    const handAt = ed.W.clone().sub(ed.S), bowAt = eb.W.clone().sub(eb.S), aim0 = aimD.clone();
    await render(lastOn + 4 * f); fig.updateMatrixWorld(true);
    const back = -fig['hand' + Dh].getWorldPosition(V()).sub(fig['arm' + Dh].getWorldPosition(V())).sub(handAt).dot(aim0);
    if (shownIn(fig) && back < L.back) note('no-follow-through', who, lastOn + 4 * f, `the string hand has gone ${(back * 100).toFixed(0)} cm back 3 frames after the release (it flies back past the ear: at least ${L.back * 100} cm)`);
    await render(lastOn + 8 * f); fig.updateMatrixWorld(true);
    const drop = fig['hand' + Bh].getWorldPosition(V()).sub(fig['arm' + Bh].getWorldPosition(V())).distanceTo(bowAt);
    if (shownIn(fig) && drop > L.armStays) note('bow-arm-drops', who, lastOn + 8 * f, `the bow hand is ${(drop * 100).toFixed(0)} cm from where it was at the release 7 frames after it (the bow arm stays out: at most ${L.armStays * 100} cm)`);
    // ---- the flight: speed as drawn, from two frames in the air
    const fl = sh.flight, tA = lastOn + f, tB = Math.min(film(fl.hit) - f * .5, tA + 6 * f);
    await render(tA); const pA = mesh.getWorldPosition(V()), visA = mesh.visible, offA = tailOf().distanceTo(tailOn);
    if (shownIn(fig) && (!visA || offA < .15)) note('never-leaves', who, tA, `on the frame after the release the arrow is ${visA ? 'still on the string' : 'not drawn'}`);
    if (tB > tA + f * .5 && S.clock === undefined) {
      await render(tB); const pB = mesh.getWorldPosition(V()), v = pB.distanceTo(pA) / (tB - tA);
      if (visA && (v < L.speed[0] || v > L.speed[1])) note('slow-arrow', who, tB, `the arrow flies at ${v.toFixed(0)} m/s between ${tA.toFixed(2)} and ${tB.toFixed(2)} s (a bow's arrow: ${L.speed[0]}-${L.speed[1]} m/s; ${fl.range.toFixed(0)} m takes ${(fl.range / 52).toFixed(2)} s)`);
    } else if (fl.speed < L.speed[0] || fl.speed > L.speed[1]) note('slow-arrow', who, tA, `the arrow's flight is ${fl.speed.toFixed(0)} m/s (a bow's arrow: ${L.speed[0]}-${L.speed[1]} m/s)`);
    // ---- the arrival: the arrow stays, the struck body answers
    const tHit = film(fl.hit), hitF = Math.ceil(tHit * fps - 1e-6) / fps;
    const tgt = S.target?.fig ?? null, partsOf = g => (g ? [g.chest, g.head].filter(Boolean) : []);
    let before = null, vel = null;
    if (tgt) { await render(hitF - 3 * f); tgt.updateMatrixWorld(true); const b3 = partsOf(tgt).map(p => p.getWorldPosition(V())); await render(hitF - f); tgt.updateMatrixWorld(true); before = partsOf(tgt).map(p => p.getWorldPosition(V())); vel = before.map((p, i) => p.clone().sub(b3[i]).multiplyScalar(.5)); }
    await render(hitF + f); const struckAt = mesh.getWorldPosition(V()), part = sh.stuck?.part ?? null, localAt = part ? part.worldToLocal(struckAt.clone()) : struckAt.clone();
    if (tgt) {
      // (how far chest and head leave the path they were on: a target that walks or runs goes on moving anyway)
      let moved = 0; for (const k of [1, 2, 3, 4]) { await render(hitF + k * f); tgt.updateMatrixWorld(true); partsOf(tgt).forEach((p, i) => { moved = Math.max(moved, p.getWorldPosition(V()).distanceTo(before[i].clone().addScaledVector(vel[i], k + 1))); }); }
      if (shownIn(tgt) && moved < L.answer) note('no-answer', who, hitF, `${S.target.name ?? 'the target'} does not answer the hit: chest and head leave the path they were on by ${(moved * 100).toFixed(1)} cm in the 4 frames after it (an answer is ${(L.answer * 100).toFixed(1)} cm or more)`);
    }
    // ---- in what it hit (round 02): the point past the surface of the declared part, inside its outline, not out of its back, not lying along it
    if (part && sh.stuck.box) for (const t of [hitF + f, S.until ?? hitF + L.stays].filter((t, i, a) => t > hitF && a.indexOf(t) === i)) {
      await render(t); if (!mesh.visible || !shownIn(part)) continue;
      const seat = arrowSeat(sh), what = S.target?.name ?? (part.name || 'what it hit'), cm = x => (x * 100).toFixed(1);
      const why = seat.depth < L.sink[0] ? (seat.depth < 0 ? `its point stops ${cm(-seat.depth)} cm short of the surface, in the air` : `its point is only ${cm(seat.depth)} cm past the surface (at least ${L.sink[0] * 100})`)
        : seat.depth > seat.thickness - L.through ? `its point is ${cm(seat.depth)} cm past the face of something ${cm(seat.thickness)} cm thick: out of its back`
        : seat.depth > L.sink[1] + .02 ? `its point is ${cm(seat.depth)} cm past the surface (at most ${L.sink[1] * 100}: buried to the vanes)`
        : seat.inside < L.outline ? (seat.inside < 0 ? `its point is ${cm(-seat.inside)} cm outside the outline of the face it is said to be in` : `its point is ${cm(seat.inside)} cm from the edge of the face it is in (at least ${L.outline * 100})`)
        : seat.off > L.square ? `it lies ${seat.off.toFixed(0)} degrees off square to the face (at most ${L.square}): along it, not in it` : null;
      if (why) { note('not-in-target', who, t, `the arrow that arrived at ${tHit.toFixed(2)} s is not in ${what}: ${why}`); break; }
    }
    // ---- nobody answers a blow that has not landed (round 02): chest and head stay on their path in the two frames before the arrival
    if (tgt && !shots.some(o => o !== S && o.target?.fig === tgt && (o.film ?? (x => x))(o.shot.flight.hit) < tHit - 1e-6 && (o.film ?? (x => x))(o.shot.flight.hit) > tHit - 10 * f) && hitF - 9 * f >= (S.from ?? 0) - 1e-6) {
      const P = []; let seen = true;
      for (const k of [9, 7, 5, 3, 2, 1]) { await render(hitF - k * f); if (!shownIn(tgt)) { seen = false; break; } tgt.updateMatrixWorld(true); P.push(partsOf(tgt).map(p => p.getWorldPosition(V()))); }
      if (seen) { const [p9, p7, p5, p3, p2, p1] = P, off = (now, a, b, k) => Math.max(...now.map((p, i) => p.distanceTo(b[i].clone().add(b[i].clone().sub(a[i]).multiplyScalar(k)))));
        const base = off(p5, p9, p7, 1), early = Math.max(off(p2, p5, p3, .5), off(p1, p5, p3, 1)) - base;
        if (early > L.earlyAnswer) note('answers-early', who, hitF - f, `${S.target.name ?? 'the target'} moves before it is struck: chest or head ${(early * 100).toFixed(1)} cm off the path it was on, in the two frames before the arrival at ${tHit.toFixed(2)} s (at most ${L.earlyAnswer * 100} cm: a struck body waits for the blow)`); }
    }
    for (const t of [Math.min(hitF + L.stays, S.until ?? Infinity), S.until ?? hitF + L.stays].filter((t, i, a) => t > hitF && a.indexOf(t) === i)) {
      await render(t); const now = mesh.getWorldPosition(V()), loc = part ? part.worldToLocal(now.clone()) : now;
      if (part && !shownIn(part)) continue;                                        // (what it is in is not in this shot: neither is it)
      if (!mesh.visible) { note('vanished-arrow', who, t, `the arrow that arrived at ${tHit.toFixed(2)} s is gone at ${t.toFixed(2)} s: it stays in what it hit`); break; }
      if (loc.distanceTo(localAt) > L.moved) { note('vanished-arrow', who, t, `the arrow that arrived at ${tHit.toFixed(2)} s is ${loc.distanceTo(localAt).toFixed(2)} m from where it struck at ${t.toFixed(2)} s`); break; }
    }
  }
  // ---- a rank: nobody looses together, and on the frame of the first release they are not one pose
  for (const names of ranks) {
    const R = shots.filter(S => names.includes(S.who)); if (R.length < 4) continue;
    const frames = R.map(S => Math.ceil((S.film ?? (s => s))(S.shot.release) * fps - 1e-6)), most = Math.max(...frames.map(fr => frames.filter(g => g === fr).length)), spread = Math.max(...frames) - Math.min(...frames);
    if (most > Math.max(2, R.length / 3) || spread < L.unison) note('in-unison', names[0], Math.min(...frames) / fps, `the rank looses together: ${most} of ${R.length} on one frame, all inside ${spread} frame(s) (releases at frames ${[...frames].sort((a, b) => a - b).join(', ')}); each has a moment of his own, spread over 0.2-0.5 s after the order (at least ${L.unison} frames)`);
    const tFirst = Math.min(...frames) / fps - 2 * f; await render(tFirst);
    const holds = R.map(S => S.shot.tm.anchor), spreadH = (Math.max(...holds) - Math.min(...holds)) * fps;
    if (spreadH < 4) note('in-unison', names[0], tFirst, `the rank reached the full draw within ${spreadH.toFixed(0)} frame(s) of each other: a row in one pose (their draws begin 0.2-0.5 s apart)`);
  }
  return found;
}
