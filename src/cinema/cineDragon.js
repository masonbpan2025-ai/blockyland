// The game's ender dragon, rigged for films (film/guides/ARMY_RUSH_BATTLE.md, "A dragon"; first used by the
// alliance-rush test, film/guides/tests/ARMY_RUSH_BATTLE/STORY-alliance-rush.md).
//
// The game builds its dragon in src/mobs.js (MobManager.spawnEnderDragon): boxes on the game's own sheet
// (public/assets/entity/enderdragon/dragon.png), fixed in one flying pose, its wings two boxes that turn about their
// middles. A film needs it to stride with an army, take off, fly, breathe, land and fight on the ground, so this file
// builds THE SAME BOXES WITH THE SAME SHEET RECTANGLES (the sizes and the applyVanillaBoxUVs rectangles are copied from
// spawnEnderDragon line by line) on joints: a neck and a tail of five links each, a jaw on a hinge, each wing a bone
// from the shoulder and a tip bone from its elbow (vanilla's proportions: the game's own bones overlap by half), each
// leg a thigh, a shin and a foot laid by two-bone IK from its hip to where its foot stands. What differs from the game's
// placement is listed in film/guides/tests/ARMY_RUSH_BATTLE/INVENTIONS-alliance-rush.md (V-1).
//
//   createFilmDragon({ name, size })        -> the figure: fig.pose(state), fig.mouthWorld(), fig.jawsWorld(), fig.measure
//   flight(keys, { size })                  -> at(t): a state on a flown path (keys [t, x, y, z]): banked, pitched, flapping
//   stride(keys, { size, ground })          -> at(t): a state on a walked or run path (keys [t, x, z]): feet planted
//   mixState(a, b, k)                       -> a state between two (a take-off, a landing)
//   strideFeet(...)                         -> the four feet of a stride (pure: what the unit tests hold)
//   breathPuffs(stream, t), createBreath()  -> the breath: a stream of the game's dragon-breath purple from the mouth to
//                                              the ground, a cloud that lingers there, the ground it scorched
//   flung({ from, vel, at, ground })        -> a thing thrown (a beast out of the dragon's jaws): where it is at t
import * as T from 'three';
import { applyVanillaBoxUVs } from '../mobVisuals/modelBuilder.js';

const PI = Math.PI, TAU = 2 * PI, U = 1.6 / 24;   // (the game's unit: its body, 24 texels across, is 1.6 m)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const rnd = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const wrapPi = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
/** A film figure's yaw for a way [dx, dz] (cineArmyBattle.yawOf: yaw 0 faces -z). */
export const yawOf = (dx, dz) => Math.atan2(-dx, -dz);

export const DRAGON_SHEET = 'assets/entity/enderdragon/dragon.png';
/** The legs in flight (rad about the body's side axis; over 0 lays a part back toward the tail): [thigh, shin on the thigh, foot on the shin], the game's own angles for its flying dragon. */
export const TUCK = { fore: [1.3, -.5, .75], hind: [1.0, .5, .75] };
/** The hide's floor: albedo = sheet ^ gamma x gain (in linear light). */
export const HIDE_FLOOR = { gamma: .26, gain: .45 };   // (round 02: the hide 1.5% -> 15%, the grey bones 31% -> 33%: a hide that is read in a film's daylight, and wing bones that are not white sticks)
/** What the floor makes of a linear albedo (the unit tests hold the hide over 6% and the bones under 50%). */
export const hideAlbedo = a => Math.pow(Math.max(0, a), HIDE_FLOOR.gamma) * HIDE_FLOOR.gain;
/** The rig's measures at size 1, in metres (the game's boxes: see the head of this file). */
export const DRAGON = {
  body: [1.6, 1.6, 4.27], stand: 2.6,                                   // the body's middle over the ground when it stands
  wing: { bone: 56 * U, at: [.8, .5, .9] },                             // each bone's length; the shoulder from the body's middle
  fore: { a: 22 * U, b: 22 * U, sole: 3 * U, hip: [12 * U, -.55, 1.2], stance: 1.15 },
  hind: { a: 29 * U, b: 29 * U, sole: 5 * U, hip: [16 * U, -.45, -1.2], stance: 1.35 },
  neck: { n: 5, step: [0, .1, .36], at: [0, .1, 2.36] }, tail: { n: 5, step: .95, at: [0, 0, -2.135] },
  span: 2 * (.8 + 112 * U), length: 11.3,
  flap: { hz: 1.15, amp: .58 }, fold: { flap: 1.12, sweep: .95, tip: -2.25 },
};
/** The four feet: fore left, fore right, hind left, hind right (the model's +x is its left). */
export const FEET = ['FL', 'FR', 'HL', 'HR'];
const FOOT = [{ leg: 'fore', side: 1, phase: 0 }, { leg: 'fore', side: -1, phase: .5 }, { leg: 'hind', side: 1, phase: .55 }, { leg: 'hind', side: -1, phase: .05 }];

let SKIN = null, SKIN_READY = Promise.resolve();
function sheet() {
  if (SKIN !== null) return SKIN;
  if (typeof document === 'undefined' || typeof T.TextureLoader !== 'function') return (SKIN = false);
  let done; SKIN_READY = new Promise(r => { done = r; });
  try { SKIN = new T.TextureLoader().load((import.meta.env?.BASE_URL ?? '/') + DRAGON_SHEET, () => done(), undefined, () => done()); SKIN.magFilter = SKIN.minFilter = T.NearestFilter; SKIN.generateMipmaps = false; SKIN.colorSpace = T.SRGBColorSpace; }
  catch { SKIN = false; done(); }
  return SKIN;
}
/** Resolves when the dragon's sheet has loaded (a page waits for it before it draws for good). */
export const dragonReady = () => SKIN_READY;

/**
 * The game's ender dragon on joints. size: times the game's (1.4: its back 4.8 m up when it stands, 23 m from wing tip
 * to wing tip). The figure faces -z at yaw 0, as every film figure does.
 */
export function createFilmDragon({ name = 'dragon', size = 1.4 } = {}) {
  const map = sheet();
  const hide = map ? { map } : { color: 0x16141c };
  // (the game's sheet is a hide of 1.5% albedo: a film's exposure, set for faces in daylight, turns that into a black cut-out with no scale or
  // bone to be read. Its floor (CHARACTER_SURFACE, "nothing goes black"): a curve on the sheet's own colours in the material, 1.5% -> 15%, the
  // grey bones 31% -> 33%. The sheet itself is the game's, untouched.)
  const floor = m => { if (!map) return m; m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.rgb = pow( max( diffuseColor.rgb, vec3( 0.0 ) ), vec3( ' + HIDE_FLOOR.gamma.toFixed(3) + ' ) ) * ' + HIDE_FLOOR.gain.toFixed(3) + ';'); }; m.customProgramCacheKey = () => 'filmDragonHide' + HIDE_FLOOR.gamma + '/' + HIDE_FLOOR.gain; return m; };
  const mat = floor(new T.MeshLambertMaterial(hide)), wingMat = floor(new T.MeshLambertMaterial({ ...hide, transparent: true, alphaTest: .25, side: T.DoubleSide }));
  const eyeMat = new T.MeshLambertMaterial({ color: 0xdf38ec, emissive: 0xa818cc });   // (the game's)
  const fig = new T.Group(); fig.name = name; fig.isDragon = true; fig.size = size; fig.props = {};
  const shell = new T.Group(); shell.name = name + ' shell'; shell.rotation.y = PI; fig.add(shell);   // (the model's front is +z, as the game builds it)
  const body = new T.Group(); body.name = name + ' body'; body.rotation.order = 'YXZ'; shell.add(body);
  const group = (parent, at, nm) => { const g = new T.Group(); g.name = nm; g.position.set(...at); parent.add(g); return g; };
  /** A box of the game's: [w, h, d] in texels, its sheet anchor (u, v), its centre in the parent. */
  const box = (parent, [w, h, d], [u, v], at, nm, { scale = 1, uvSize = [w, h, d], material = mat } = {}) => {
    const g = new T.BoxGeometry(w * U * scale, h * U * scale, d * U); applyVanillaBoxUVs(g, u, v, 256, 256, ...uvSize);
    const m = new T.Mesh(g, material); m.name = nm; m.position.set(...at); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const parts = {};
  parts.body = box(body, [24, 24, 64], [0, 0], [0, 0, 0], 'body');
  for (let i = 0; i < 4; i++) box(body, [2, 4, 6], [220, 0], [0, .8 + 2 * U, 1.5 - i], 'spine ' + i);
  // the neck: five links, each a child of the one before it (the game's five boxes, 0.37 m apart)
  const neck = []; { let p = body, at = DRAGON.neck.at; for (let i = 0; i < 5; i++) { const g = group(p, at, 'neck ' + i); const m = box(g, [10, 10, 14], [112, 54], [0, 0, 0], 'neck box ' + i); m.rotation.x = .12; box(m, [2, 4, 6], [220, 0], [0, 7 * U, 0], 'neck spine ' + i); neck.push(g); p = g; at = DRAGON.neck.step; } }
  const head = group(neck[4], [0, .1, .2], 'head'); head.rotation.order = 'YXZ';
  parts.head = box(head, [16, 16, 16], [112, 30], [0, 0, 0], 'skull');
  box(head, [12, 5, 16], [176, 44], [0, -2 * U, 12 * U], 'snout');
  const jaw = group(head, [0, -4 * U, 4 * U], 'jaw'); box(jaw, [12, 4, 16], [176, 65], [0, -2 * U, 8 * U], 'jaw box');
  for (const s of [-1, 1]) { const h = box(head, [2, 4, 6], [112, 0], [s * 5 * U, 9 * U, -5 * U], 'horn'); h.rotation.x = -.35;
    const e = new T.Mesh(new T.BoxGeometry(.12, .12, .12), eyeMat); e.name = 'eye'; e.position.set(s * 8 * U, 2 * U, 4 * U); head.add(e); }
  const mouth = group(head, [0, -4 * U, 20 * U], 'mouth'), jaws = group(head, [0, -4.5 * U, 14 * U], 'jaws');
  // the wings: a bone from the shoulder, a tip bone from its elbow, each with its membrane trailing behind it
  const membrane = (parent, v, s, nm) => { const L = 56 * U, g = new T.PlaneGeometry(L, L); g.rotateX(PI / 2); const uv = g.attributes.uv, mirror = s < 0, u0 = (mirror ? 56 : 0) / 256, u1 = (mirror ? 0 : 56) / 256, v1 = 1 - v / 256, v0 = 1 - (v + 56) / 256;
    // (u = 0 is the wing's outer end on both sides, as the game maps it; the sheet's top row lies along the bone)
    uv.setXY(0, u1, v1); uv.setXY(1, u0, v1); uv.setXY(2, u1, v0); uv.setXY(3, u0, v0);
    const m = new T.Mesh(g, wingMat); m.name = nm; m.position.set(s * 28 * U, 0, -26 * U); m.castShadow = true; parent.add(m); return m; };
  const wings = [1, -1].map(s => { const sh = group(body, [s * DRAGON.wing.at[0], DRAGON.wing.at[1], DRAGON.wing.at[2]], 'wing ' + (s > 0 ? 'L' : 'R')); sh.rotation.order = 'YZX';
    box(sh, [56, 8, 8], [112, 88], [s * 28 * U, 0, 0], 'wing bone'); membrane(sh, 88, s, 'wing membrane');
    const tip = group(sh, [s * 56 * U, 0, 0], 'wing tip'); tip.rotation.order = 'YZX'; box(tip, [56, 4, 4], [112, 136], [s * 28 * U, 0, 0], 'tip bone'); membrane(tip, 144, s, 'tip membrane');
    return { s, sh, tip }; });
  // the legs: a thigh from the hip, a shin from the knee, a foot kept level
  const legs = FOOT.map(({ leg, side }, i) => { const D = DRAGON[leg], fore = leg === 'fore', hip = group(body, [side * D.hip[0], D.hip[1], D.hip[2]], 'leg ' + FEET[i]);
    if (fore) box(hip, [8, 24, 8], [112, 104], [0, -12 * U, 0], 'thigh'); else box(hip, [16, 32, 16], [0, 0], [0, -16 * U, 0], 'thigh');
    const knee = group(hip, [0, -D.a, 0], 'knee'); if (fore) box(knee, [6, 24, 6], [226, 138], [0, -11 * U, 0], 'shin'); else box(knee, [12, 32, 12], [196, 0], [0, -14.5 * U, 0], 'shin');
    const foot = group(knee, [0, -D.b, 0], 'foot'); if (fore) box(foot, [8, 4, 16], [144, 104], [0, -1 * U, 4 * U], 'foot box'); else box(foot, [18, 6, 24], [112, 0], [0, -2 * U, 4 * U], 'foot box');
    return { hip, knee, foot, D, fore, side }; });
  // the tail: five links, tapering (the game's)
  const tail = []; { let p = body, at = DRAGON.tail.at; for (let i = 0; i < 5; i++) { const k = 1 - i * .12, g = group(p, at, 'tail ' + i); const m = box(g, [10, 10, 16], [112, 54], [0, 0, -8 * U], 'tail box ' + i, { scale: k, uvSize: [10, 10, 14] }); box(m, [2, 4, 6], [220, 0], [0, 5 * U * k + 2 * U, 0], 'tail spine ' + i); tail.push(g); p = g; at = [0, -.08, -DRAGON.tail.step]; } }
  fig.scale.setScalar(size);
  Object.assign(fig, { shell, body, neck, head, jaw, wings, legs, tail, parts, mouth, jaws });
  fig.measure = { size, span: DRAGON.span * size, length: DRAGON.length * size, stand: DRAGON.stand * size, back: (DRAGON.stand + .8) * size, belly: (DRAGON.stand - .8) * size };
  const _q = new T.Quaternion(), _q2 = new T.Quaternion(), _e = new T.Euler(), DOWN = V(0, -1, 0), _a = V(), _b = V(), _n = V();
  // (the legs of a flying dragon, as the game holds them: the thighs laid back along the belly, the forelegs' shins folded under them, the hind legs' trailing; round 01 turned
  // the thighs 40 degrees and the legs hung their whole length under it)
  const qx = a => new T.Quaternion().setFromEuler(new T.Euler(a, 0, 0));
  const TUCKS = { fore: { thigh: qx(TUCK.fore[0]), shin: qx(TUCK.fore[1]), foot: qx(TUCK.fore[2]) }, hind: { thigh: qx(TUCK.hind[0]), shin: qx(TUCK.hind[1]), foot: qx(TUCK.hind[2]) } };
  /**
   * Lay the dragon as a state says: { x, y, z, yaw, pitch (nose up), roll (banked right), up (the body's middle over y,
   * m), air (0 on its feet, 1 flying: the legs tuck), flap (rad, wings up), fold (0 spread, 1 folded), sweep, twist,
   * tipLag (rad the tips trail the flap by), neck: { pitch, yaw, curl }, head: { pitch, yaw }, jaw (0-1), tail: { sway,
   * lift, phase }, feet: [[x, y, z] x 4] (world; on its feet) }.
   */
  fig.pose = st => {
    fig.visible = true; fig.userData.state = st; const air = clamp(st.air ?? 0), s = size;
    fig.position.set(st.x, st.y, st.z); fig.rotation.set(0, st.yaw ?? 0, 0);
    body.position.set(0, (st.up ?? DRAGON.stand * s) / s, 0); body.rotation.set(-(st.pitch ?? 0), 0, st.roll ?? 0);
    const fold = clamp(st.fold ?? 1 - air), F = DRAGON.fold, flap = st.flap ?? 0, lag = st.tipLag ?? 0;
    for (const w of wings) { w.sh.rotation.set(-(st.twist ?? 0) * (1 - fold), w.s * lerp(st.sweep ?? 0, F.sweep, fold), w.s * lerp(flap, F.flap, fold));
      w.tip.rotation.set(0, w.s * lerp(0, .25, fold), w.s * lerp(lag, F.tip, fold)); }
    const N = st.neck ?? {}, np = N.pitch ?? 0, ny = N.yaw ?? 0, curl = N.curl ?? 0;
    neck.forEach((g, i) => g.rotation.set(-np / 5 + curl * (i < 2 ? -1 : i > 2 ? 1 : 0) * .22, ny / 5, 0));
    const H = st.head ?? {}; head.rotation.set(-(H.pitch ?? 0), H.yaw ?? 0, H.roll ?? 0); jaw.rotation.x = .75 * clamp(st.jaw ?? 0);
    const Tl = st.tail ?? {}, ph = Tl.phase ?? 0, sway = Tl.sway ?? .12, lift = Tl.lift ?? 0;
    tail.forEach((g, i) => g.rotation.set(lift / 5, sway * Math.sin(ph - i * .7) * (.5 + .25 * i), 0));
    fig.updateMatrixWorld(true);
    // the legs: on its feet, each from its hip to its foot; in the air, tucked as the game's flying dragon holds them
    legs.forEach((L, i) => {
      const TK = TUCKS[L.fore ? 'fore' : 'hind']; let qT = TK.thigh, qS = TK.shin, qF = TK.foot;
      const target = air < 1 && st.feet?.[i] ? body.worldToLocal(_a.set(st.feet[i][0], st.feet[i][1] + L.D.sole * s, st.feet[i][2])) : null;
      if (target) {
        const { a, b } = L.D, h = L.hip.position, d = _b.copy(target).sub(h), len = clamp(d.length(), Math.abs(a - b) + .02, a + b - .01), dir = d.normalize();
        const A = Math.acos(clamp((a * a + len * len - b * b) / (2 * a * len), -1, 1)), bend = _n.set(0, 0, L.fore ? -1 : 1), axis = V().crossVectors(dir, bend).normalize();
        const thighDir = dir.clone().applyAxisAngle(axis, A), kneeP = thighDir.clone().multiplyScalar(a).add(h), shinDir = h.clone().addScaledVector(dir, len).sub(kneeP).normalize();
        const q1 = new T.Quaternion().setFromUnitVectors(DOWN, thighDir), q2 = new T.Quaternion().setFromUnitVectors(DOWN, shinDir.applyQuaternion(_q.copy(q1).invert()));
        const q3 = _q2.copy(q1).multiply(q2).invert().clone();
        qT = air > 0 ? q1.slerp(TK.thigh, air) : q1; qS = air > 0 ? q2.slerp(TK.shin, air) : q2; qF = air > 0 ? q3.slerp(TK.foot, air) : q3;
      }
      L.hip.quaternion.copy(qT); L.knee.quaternion.copy(qS); L.foot.quaternion.copy(qF);
    });
    fig.updateMatrixWorld(true);
  };
  /** Where its breath leaves it (the front of its jaws), and the point between its jaws (what it holds there). */
  fig.mouthWorld = () => { fig.updateMatrixWorld(true); return mouth.getWorldPosition(V()); };
  fig.jawsWorld = () => { fig.updateMatrixWorld(true); return jaws.getWorldPosition(V()); };
  /** The way its head points (a unit vector, world). */
  fig.headingWorld = () => { fig.updateMatrixWorld(true); return V(0, 0, 1).transformDirection(head.matrixWorld); };
  /** The world place of a foot's sole as it is posed (for a check). */
  fig.soleWorld = i => { fig.updateMatrixWorld(true); return legs[i].foot.localToWorld(V(0, -legs[i].D.sole, 0)); };
  /** A point on its hide: part 'body' | 'wingL' | 'wingR' | 'neck', at [x, y, z] in that part's own frame (an arrow stuck in it rides with it). */
  fig.hide = part => (part === 'wingL' ? wings[0].sh : part === 'wingR' ? wings[1].sh : part === 'neck' ? neck[2] : body);
  return fig;
}

// ---------------------------------------------------------------------------------------------- paths
/** A smooth curve through timed points: keys [[t, ...p]], at(t) -> p (Catmull-Rom on the keys' own times), vel(t). */
function curve(keys) {
  const n = keys.length, dim = keys[0].length - 1, tan = keys.map((k, i) => { const a = keys[Math.max(0, i - 1)], b = keys[Math.min(n - 1, i + 1)], dt = (b[0] - a[0]) || 1; return k.slice(1).map((_, j) => (b[j + 1] - a[j + 1]) / dt); });
  const seg = t => { let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++; return i; };
  const at = t => { t = clamp(t, keys[0][0], keys[n - 1][0]); const i = seg(t), a = keys[i], b = keys[i + 1], h = (b[0] - a[0]) || 1, u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
    const out = new Array(dim); for (let j = 0; j < dim; j++) out[j] = (2 * u3 - 3 * u2 + 1) * a[j + 1] + (u3 - 2 * u2 + u) * h * tan[i][j] + (-2 * u3 + 3 * u2) * b[j + 1] + (u3 - u2) * h * tan[i + 1][j]; return out; };
  const vel = (t, e = 1 / 120) => { const a = at(t - e), b = at(t + e); return a.map((x, j) => (b[j] - x) / (2 * e)); };
  return { at, vel, t0: keys[0][0], t1: keys[n - 1][0] };
}
const neckFor = (pitch, yaw = 0, curl = 0) => ({ pitch, yaw, curl });
/**
 * A flown path: keys [[t, x, y, z], ...] (y: the body's middle, world). at(t) -> a state for fig.pose: yaw along its
 * way, nose up as it climbs, banked into its turns, its wings beating (faster as it climbs or hangs in the air, held
 * out as it glides down), the tips trailing the beat, its body rising against each down-stroke, its neck held level,
 * its tail streaming. o.size: the dragon's (the beat slows with size).
 */
export function flight(keys, { size = 1.4, phase = 0, hz = DRAGON.flap.hz, amp = DRAGON.flap.amp } = {}) {
  const C = curve(keys), dt = 1 / 60, n = Math.max(2, Math.ceil((C.t1 - C.t0) / dt) + 1), PH = new Float32Array(n); let p = phase * TAU;
  const rate = t => { const [vx, vy, vz] = C.vel(t), sp = Math.hypot(vx, vz); return TAU * hz / Math.sqrt(size / 1.4) * (1 + .45 * clamp(vy / 6, -.6, 1) + .5 * clamp(1 - sp / 9)); };
  for (let i = 0; i < n; i++) { PH[i] = p; p += rate(C.t0 + i * dt) * dt; }
  const phaseAt = t => { const f = clamp((t - C.t0) / dt, 0, n - 1), i = Math.floor(f), j = Math.min(n - 1, i + 1); return PH[i] + (PH[j] - PH[i]) * (f - i); };
  const at = t => {
    const [x, y, z] = C.at(t), [vx, vy, vz] = C.vel(t), sp = Math.hypot(vx, vz), speed = Math.hypot(sp, vy);
    const yaw = sp > .2 ? yawOf(vx, vz) : (keys.yaw0 ?? 0), [ax, , az] = C.vel(t + .15), yaw2 = Math.hypot(ax, az) > .2 ? yawOf(ax, az) : yaw, turn = wrapPi(yaw2 - yaw) / .15;
    const ph = phaseAt(t), glide = clamp(-vy / 5) * clamp(sp / 8), A = amp * (1 - .7 * glide), flap = A * Math.sin(ph) + .12;
    return { x, y: y - DRAGON.stand * size, z, up: DRAGON.stand * size - .22 * size * Math.sin(ph) * (1 - glide), yaw, pitch: clamp(Math.atan2(vy, Math.max(3, sp)) * .7, -.5, .6), roll: clamp(-turn * sp / 14, -.6, .6),
      air: 1, fold: 0, flap, tipLag: A * .75 * Math.sin(ph - .9) - .12, sweep: .1 + .25 * glide, twist: .1 * Math.cos(ph), neck: neckFor(-.1 - clamp(Math.atan2(vy, Math.max(3, sp)) * .5, -.4, .4), clamp(turn * .25, -.4, .4), .5),
      head: { pitch: -.1, yaw: clamp(turn * .2, -.3, .3) }, jaw: 0, tail: { sway: .16, lift: -.12 + .1 * Math.sin(ph - 1.2), phase: t * 2.2 }, feet: null, speed, flapPhase: ph };
  };
  at.t0 = C.t0; at.t1 = C.t1; at.curve = C; return at;
}
/**
 * The four feet of a stride. pathAt(s) -> { x, z, yaw } at s metres along the way; s: how far the body has come; L: the
 * ground it covers in one cycle of its legs; duty: the share of a cycle a foot is planted. Each foot is planted where
 * its hip will pass (half its stance ahead of the hip as it lands, half behind as it lifts) and stays there, then
 * swings to its next place on an arc `lift` high. Returns [{ p: [x, y, z], planted, u }] (FL, FR, HL, HR).
 */
export function strideFeet(pathAt, s, { L = 4.6, duty = .55, size = 1.4, ground = 0, lift = .5, phases = FOOT.map(f => f.phase) } = {}) {
  const gy = typeof ground === 'function' ? ground : () => ground;
  const place = (i, s0) => { const F = FOOT[i], D = DRAGON[F.leg], c = pathAt(s0 + D.hip[2] * size + duty * L / 2), rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), x = c.x - F.side * D.stance * size * rx, z = c.z - F.side * D.stance * size * rz; return [x, gy(x, z), z]; };
  return FOOT.map((F, i) => { const c = s / L + phases[i], k = Math.floor(c), u = c - k, s0 = (k - phases[i]) * L;
    if (u < duty) return { p: place(i, s0), planted: true, u: u / duty };
    const a = place(i, s0), b = place(i, s0 + L), w = (u - duty) / (1 - duty), e = ease(w);
    return { p: [lerp(a[0], b[0], e), lerp(a[1], b[1], e) + lift * size * Math.sin(PI * w), lerp(a[2], b[2], e)], planted: false, u: w }; });
}
/**
 * A walked or run path: keys [[t, x, z], ...]. at(t) -> a state for fig.pose: its feet planted and swung by
 * strideFeet (a cycle covers more ground the faster it goes), its body rocking over them, wings folded back and up,
 * its neck low and forward, the head nodding with the stride. o.ground: a height or (x, z) -> height. o.L: the ground
 * one cycle of its legs covers (m; by default from its usual speed). o.body: the height its body rides over (a height
 * or (x, z) -> height; the ground's by default: over steps give a ramp, so the body does not jump as the feet step
 * down). o.halt: it stands at the path's end (every foot down there). Before the path's first key and after its last it stands where the path starts and ends.
 */
export function stride(keys, { size = 1.4, ground = 0, body = null, phase = 0, neck = -.42, L: L0 = null, halt = false } = {}) {
  const C = curve(keys), dt = 1 / 60, n = Math.max(2, Math.ceil((C.t1 - C.t0) / dt) + 1), S = new Float32Array(n), gy = typeof ground === 'function' ? ground : () => ground, by = body === null ? gy : typeof body === 'function' ? body : () => body; let acc = 0;
  for (let i = 1; i < n; i++) { const [vx, vz] = C.vel(C.t0 + (i - .5) * dt); acc += Math.hypot(vx, vz) * dt; S[i] = acc; }
  const sAt = t => { const f = clamp((t - C.t0) / dt, 0, n - 1), i = Math.floor(f), j = Math.min(n - 1, i + 1); return S[i] + (S[j] - S[i]) * (f - i); };
  const tOf = s => { if (s <= 0) return C.t0 + s / Math.max(.5, Math.hypot(...C.vel(C.t0))); if (s >= acc) return C.t1 + (s - acc) / Math.max(.5, Math.hypot(...C.vel(C.t1))); let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < s) lo = m; else hi = m; } return C.t0 + (lo + (s - S[lo]) / Math.max(1e-6, S[hi] - S[lo])) * dt; };
  // (one length of stride for the whole path, from its usual speed: a foot that is planted stays where it is when the pace changes)
  const speeds = []; for (let i = 0; i < n; i += 6) speeds.push(Math.hypot(...C.vel(C.t0 + i * dt))); speeds.sort((p, q) => p - q);
  // (halt: it stands at the end of the path, so the stride is fitted to end with all four feet down: a whole number of half cycles)
  const L1 = L0 ?? (2.6 + .42 * speeds[Math.floor(speeds.length * .7)]) * size, L = halt && acc > .5 ? acc / (Math.max(1, Math.round(2 * acc / L1)) / 2) : L1, phases = FOOT.map(f => f.phase + phase);
  let lastYaw = keys.yaw0 ?? 0; { const [vx, vz] = C.vel(C.t0 + .01); if (Math.hypot(vx, vz) > .05) lastYaw = yawOf(vx, vz); }
  const yawAt = t => { const [vx, vz] = C.vel(clamp(t, C.t0 + .01, C.t1 - .01)); return Math.hypot(vx, vz) > .05 ? yawOf(vx, vz) : lastYaw; };
  const pathAt = s => { const t = tOf(s); if (t < C.t0 || t > C.t1) { const e = t < C.t0 ? C.t0 : C.t1, [x, z] = C.at(e), yaw = yawAt(e), d = t < C.t0 ? s : s - acc; return { x: x - Math.sin(yaw) * d, z: z - Math.cos(yaw) * d, yaw }; } const [x, z] = C.at(t); return { x, z, yaw: yawAt(t) }; };
  const at = t => {
    const [x, z] = C.at(t), [vx, vz] = C.vel(clamp(t, C.t0, C.t1)), sp = t < C.t0 || t > C.t1 ? 0 : Math.hypot(vx, vz), s = sAt(t), c = s / L + phase;
    const feet = strideFeet(pathAt, s, { L, size, ground: gy, lift: .25 + .05 * sp, phases }), run = clamp(sp / 6), ph = c * TAU;
    return { x, y: by(x, z), z, yaw: yawAt(t), up: (DRAGON.stand - .12 * run + .07 * run * Math.sin(2 * ph)) * size, pitch: .03 * run * Math.sin(2 * ph + .8) - .04 * run, roll: .035 * Math.sin(ph) * (sp > .1 ? 1 : 0),
      air: 0, fold: 1, flap: 0, neck: neckFor(neck + .05 * run * Math.sin(2 * ph), .08 * Math.sin(ph), .6), head: { pitch: -neck * .55 + .04 * Math.sin(2 * ph + 1), yaw: 0 }, jaw: 0,
      tail: { sway: .14 + .1 * run, lift: -.05, phase: ph }, feet: feet.map(f => f.p), planted: feet.map(f => f.planted), speed: sp, s };
  };
  at.t0 = C.t0; at.t1 = C.t1; at.pathAt = pathAt; at.sAt = sAt; at.L = L; return at;
}
/** A state between two (k: 0 the first, 1 the second): every number between, the yaw the short way, the feet the first's until it is in the air. */
export function mixState(a, b, k) {
  k = clamp(k); if (k <= 0) return a; if (k >= 1) return b;
  const mix = (p, q) => (typeof p === 'number' && typeof q === 'number' ? lerp(p, q, k) : p && q && typeof p === 'object' && !Array.isArray(p) ? Object.fromEntries([...new Set([...Object.keys(p), ...Object.keys(q)])].map(key => [key, mix(p[key] ?? 0, q[key] ?? 0)])) : k < .5 ? p : q);
  const out = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) out[key] = key === 'feet' || key === 'planted' ? (a.feet ? a[key] : b[key]) : mix(a[key] ?? 0, b[key] ?? 0);
  out.yaw = (a.yaw ?? 0) + wrapPi((b.yaw ?? 0) - (a.yaw ?? 0)) * k; return out;
}

// ---------------------------------------------------------------------------------------------- the breath
/** The game's dragon breath (its fireball and the cloud it leaves are purple: src/enderDragonBehavior.js): hot at the mouth, purple in the air, dark as it thins. */
export const BREATH = { hot: [1, .42, 1], mid: [.82, .22, .95], cool: [.34, .1, .5], speed: 30, rate: 110, spread: .06, linger: .9, size: [.25, 1.0], cloud: [.5, 1.05], rise: .9, lamp: 9 };
// (round 02: no channel of its colours is over 1: an unlit cube brighter than that is white on the screen, and round 01's washed the frame it filled. Its stream is narrower
// (a puff 0.25 m at the mouth, 1 m where it lands), and its cloud lower (its cubes at most 1.05 m, their middles under 1.2 m): a man in it is seen from the chest up.)
/**
 * The breath at t. stream: { from(t) -> [x, y, z] (the mouth), to(t) -> [x, y, z] (where it is aimed, on the ground),
 * t0, t1, seed, speed, rate, spread }. Returns { puffs: [{ p, size, c, a }] (in the air and rolling on the ground),
 * ground: [{ p, age }] (where it has landed, newest last: the ground it scorches), on: 0-1 (how hard it blows now) }.
 * A puff leaves the mouth at its own time and flies straight at where the breath was aimed then, widening; where it
 * lands it rolls outward along the ground for `linger` seconds and thins.
 */
export function breathPuffs(stream, t) {
  const { from, to, t0, t1, seed = 1, speed = BREATH.speed, rate = BREATH.rate, spread = BREATH.spread, linger = BREATH.linger } = stream, puffs = [], ground = [];
  if (t < t0) return { puffs, ground, on: 0 };
  const n = Math.floor((Math.min(t, t1) - t0) * rate);
  for (let i = 0; i <= n; i++) {
    const te = t0 + i / rate, age = t - te, a = from(te), b = to(te), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dist = Math.hypot(...d) || 1, fly = dist / speed;
    const r1 = rnd(i, seed) - .5, r2 = rnd(i, seed + 7) - .5, r3 = rnd(i, seed + 13);
    if (age < fly) { const u = age / fly, w = spread * dist * u; puffs.push({ p: [a[0] + d[0] * u + r1 * w, a[1] + d[1] * u + r2 * w * .6, a[2] + d[2] * u + (r3 - .5) * w], size: BREATH.size[0] + (BREATH.size[1] - BREATH.size[0]) * u, c: u < .45 ? BREATH.hot : BREATH.mid, a: .95 - .25 * u }); continue; }
    const g = age - fly; if (i % 6 === 0) ground.push({ p: [b[0], b[1], b[2]], age: g });
    if (g > linger || i % 3) continue;   // (every third puff rolls on as cloud: a cloud a man can be seen in)
    const k = g / linger, ang = TAU * r3, out = (.6 + 1.6 * Math.sqrt(k)) * (.5 + rnd(i, seed + 3)), hx = d[0] / dist, hz = d[2] / dist;
    puffs.push({ p: [b[0] + Math.cos(ang) * out + hx * 1.6 * k, b[1] + .25 + BREATH.rise * k * rnd(i, seed + 5), b[2] + Math.sin(ang) * out + hz * 1.6 * k], size: BREATH.cloud[0] + (BREATH.cloud[1] - BREATH.cloud[0]) * k, c: k < .3 ? BREATH.mid : BREATH.cool, a: 1 - k, cloud: true });
  }
  return { puffs, ground, on: t <= t1 ? clamp((t - t0) / .25) : clamp(1 - (t - t1) / .3) };
}
/**
 * The breath drawn: one instanced mesh of unlit, half-clear cubes for the stream and its cloud (two draw calls with the scorch; drawn
 * as a smoke that covers, not as light that adds: a cloud of added light turns a frame white from inside it), a
 * light where it lands. show(streams, t): every stream of the film at film time t. o.max: cubes; o.scorch: patches;
 * o.gain: how bright; o.opacity: how much one cube covers (a cloud's cube thins by getting smaller).
 */
export function createBreath(scene, { max = 420, scorch = 160, light = true, gain = 1, opacity = .42 } = {}) {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, fog: false }), max);
  mesh.name = 'dragon breath'; mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3); scene.add(mesh);
  const pg = new T.PlaneGeometry(1, 1); pg.rotateX(-PI / 2);
  const marks = new T.InstancedMesh(pg, new T.MeshBasicMaterial({ color: 0x1a0e22, transparent: true, opacity: .55, depthWrite: false }), scorch); marks.name = 'breath scorch'; marks.frustumCulled = false; marks.renderOrder = 1; scene.add(marks);
  const lamp = light ? new T.PointLight(0xc060ff, 0, 26, 1.6) : null; if (lamp) { lamp.name = 'breath light'; scene.add(lamp); }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = V(), s = V(), col = new T.Color(), e = new T.Euler();
  function show(streams, t) {
    let n = 0, k = 0, on = 0, at = null;
    for (const st of streams) { const B = breathPuffs(st, t); if (B.on > on) { on = B.on; at = st.to(Math.min(t, st.t1)); }
      for (const f of B.puffs) { if (n >= max) break; e.set(f.p[0] * 3.1 + t * 2, f.p[2] * 2.3, f.p[1] * 1.7); q.setFromEuler(e); m4.compose(p.set(...f.p), q, s.setScalar(f.size * (f.cloud ? Math.sqrt(f.a) : 1))); mesh.setMatrixAt(n, m4); const w = gain * (f.cloud ? .6 + .4 * f.a : 1); col.setRGB(f.c[0] * w, f.c[1] * w, f.c[2] * w); mesh.setColorAt(n, col); n++; }
      for (const g of B.ground) { if (k >= scorch) break; const r = 2.2 + 1.2 * rnd(k, 3); q.setFromAxisAngle(V(0, 1, 0), rnd(k, 9) * TAU); m4.compose(p.set(g.p[0], g.p[1] + .03 + .002 * (k % 7), g.p[2]), q, s.set(r, 1, r * .8)); marks.setMatrixAt(k++, m4); } }
    mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    marks.count = k; marks.visible = k > 0; marks.instanceMatrix.needsUpdate = true;
    if (lamp) { lamp.intensity = BREATH.lamp * gain * on; if (at) lamp.position.set(at[0], at[1] + 1.6, at[2]); }
    return { cubes: n, marks: k, on };
  }
  return { mesh, marks, lamp, show, hide() { mesh.visible = marks.visible = false; if (lamp) lamp.intensity = 0; } };
}

// ---------------------------------------------------------------------------------------------- thrown things
/**
 * A thing thrown: flung({ from: [x, y, z], vel: [vx, vy, vz], at, ground, spin: [rad/s about its side, about its
 * length], slide: m }) -> fn(t) -> { p: [x, y, z], pitch, roll, air: true|false, landed: t } or null before `at`. It
 * flies as a thrown thing does (9.8 m/s2), turns as it flies, lands where its arc meets the ground, slides and stops.
 * fn.land: when; fn.spot: where it lands; fn.apex: how high above `from`.
 */
export function flung({ from, vel, at, ground = 0, spin = [3.2, 0], slide = 1.6, rest = [PI / 2, 0] }) {
  const g = 9.8, gy = typeof ground === 'function' ? ground : () => ground, y0 = from[1];
  let T1 = (vel[1] + Math.sqrt(Math.max(0, vel[1] * vel[1] + 2 * g * Math.max(0, y0 - gy(from[0], from[2]))))) / g;
  for (let n = 0; n < 3; n++) { const lx = from[0] + vel[0] * T1, lz = from[2] + vel[2] * T1; T1 = (vel[1] + Math.sqrt(Math.max(0, vel[1] * vel[1] + 2 * g * (y0 - gy(lx, lz))))) / g; }
  const spot = [from[0] + vel[0] * T1, gy(from[0] + vel[0] * T1, from[2] + vel[2] * T1), from[2] + vel[2] * T1], vh = Math.hypot(vel[0], vel[2]) || 1, ts = slide > 0 ? 2 * slide / vh : 0;
  const fn = t => { const u = t - at; if (u < 0) return null;
    if (u < T1) return { p: [from[0] + vel[0] * u, y0 + vel[1] * u - g * u * u / 2, from[2] + vel[2] * u], pitch: spin[0] * u, roll: spin[1] * u, air: true, landed: null };
    const w = clamp((u - T1) / (ts || 1)), d = slide * (1 - (1 - w) ** 2), k = ease(clamp((u - T1) / .25));
    return { p: [spot[0] + vel[0] / vh * d, spot[1], spot[2] + vel[2] / vh * d], pitch: lerp(spin[0] * T1, Math.round(spin[0] * T1 / PI) * PI + rest[0], k), roll: lerp(spin[1] * T1, rest[1], k), air: false, landed: at + T1 }; };
  fn.land = at + T1; fn.spot = spot; fn.apex = vel[1] > 0 ? vel[1] * vel[1] / (2 * g) : 0; fn.rest = at + T1 + ts;
  fn.events = [{ t: at + T1, kind: 'land', at: spot, dir: [vel[0] / vh, vel[2] / vh], strength: clamp(Math.hypot(...vel) / 9, .5, 1.8) }];
  return fn;
}
