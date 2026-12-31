// The cavalry spear kit (film/guides/HORSE_RIDING.md, "Cavalry spear fights"; its test is act IX of
// skilltest-horse-riding.html: src/cinema/skillTests/horseRidingSpear.js; the reference is read in
// film/guides/tests/HORSE_RIDING/spear/REFERENCE_STUDY.md).
//
// A spear is for a RIDER. On foot it stays banned (film/README.md; film/scripts/check-film-weapons.mjs accepts a spear
// only when it carries this kit's mark, prop.userData.cavalrySpear, and its holder is in a saddle on that frame).
//
// What the kit gives, and no more:
//   createSpear(fig, o)          the game's own spear as the game draws it in a hand (the picture <tier>_spear_in_hand,
//                                built by createMinecraftSword at the game's pixel size), on a shaft lengthened to a
//                                cavalry spear's 2.7 m; fig.props.spear, held a fifth from its butt. item: 'trident'
//                                gives the game's trident the same way
//   HOLDS, mixHold               where the fist is and where the spear points, in the rider's own frame:
//                                upright, couch, across, overhand, high
//   rideWithSpear(mount, st, hold, o)   seat the rider (cineRide) with the spear in that hold: the fist put where the
//                                hold says by the arm's own IK, then the hand turned so the spear lies on its line
//   spearLine, pointIn, pointOnBoard, shaftOn, shaftOnBoard, shaftGap, spearClear
//                                what a paused frame shows, measured on the posed figures: how deep the point is in a
//                                chest or past a board's face, how the shaft lies on a body or a board, how far two
//                                shafts are apart, and whether a spear passes through its holder or a horse
//   throwRider(horse, rider, path, o)   a rider thrown up and back out of his saddle by a shaft across him (the
//                                reference's 41.2-41.6 s); the same answer as cineRide.unseat gives, so a film's
//                                fall code takes either
//   dropSpear(prop, o)           a spear that leaves a struck man's fist, turns in the air and stands in the ground
//
// A point that reaches a regular rider's body ends him with cineRide.unseat (a fall where he is struck). throwRider is
// for a shaft across a body or a blow on a board. Nothing here types where a blow lands: a scene moves the two routes
// until these measures say the point or the shaft is where the rule wants it, on the contact frame.
import * as T from 'three';
import { createMinecraftSword, itemPixels } from './minecraftWeapons.js';
import { holderVolumes } from './cineBodies.js';
import { seatRider } from './cineRide.js';

const PI = Math.PI, FPS = 30;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };

/**
 * The spear's own numbers.
 *   pixel, depth: the game's. Its item model spear_in_hand draws the 32 x 32 held picture 1.7 blocks wide and 0.85 of a
 *     sixteenth of a block thick in a third-person hand (scale [1.7, 1.7, 0.85]): a pixel of 5.3 cm, a spear 5.3 cm
 *     thick and 2.40 m along its diagonal.
 *   length: the reference's 2.6-2.8 m, for riders: the game's picture with four more pixels of its own shaft, added
 *     under the head. Its head, its leather wrap, its butt and its pixel stay the game's. (A length under the picture's own, 0 for one, keeps the game's 2.40 m.)
 *   grip: the share of it behind the fist. A rider's fist is a fifth from the butt, as the reference's couched spears
 *     are held: just behind the game's leather wrap (0.75-1.20 m from the butt), not on it. (A fist on the wrap would
 *     leave 1.2 m of wood ahead of it, and a sweep across a lane lands 1.2-1.5 m from the fist.)
 *   brightest, knee: the iron spear's head is white pixels on a flat face 0.4 m wide that turns to the sun in every
 *     sweep: at the picture's own values it was 1.5 times over white under a noon sun and bloomed into a white blob
 *     over the struck man for half a second of the slow sweep. A picture's light pixels are brought down until its
 *     lightest is no lighter than `brightest` under white light (about a figure's pale armour, which does not bloom);
 *     pixels darker than `knee` (the wood of the shaft) keep the game's own values.
 *   metalness, roughness: duller than a sword's 0.32 and 0.36, for the same wide face.
 */
export const SPEAR = Object.freeze({ length: 2.7, grip: .2, pixel: 1.7 / 32, depth: .85 / 16, metalness: .12, roughness: .72, brightest: .62, knee: .3 });

const opaque = (p, x, y) => x >= 0 && y >= 0 && x < p.width && y < p.height && p.data[(y * p.width + x) * 4 + 3] > 128;
/** How long an item's picture is along its own diagonal, in half pixel-diagonals (metres = this / sqrt(2) * the pixel). */
export function pictureSpan(p) {
  let lo = Infinity, hi = -Infinity;
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (opaque(p, x, y)) { lo = Math.min(lo, x + (p.height - 1 - y)); hi = Math.max(hi, x + 1 + (p.height - y)); }
  return hi > lo ? hi - lo : 0;
}
/**
 * The row of a head-up picture that is plain shaft just under its head: the first row from the top that is as wide as
 * the shaft (the commonest width of a row) and is drawn again, pixel for pixel, one row down and one pixel to the
 * left. (The game's held spear: the tenth row, plain wood between the head's barbs and the leather wrap.) Where no
 * row is drawn twice, the third from the bottom.
 */
export function shaftRow(p) {
  const w = p.width, h = p.height, cnt = [], seen = new Map();
  for (let y = 0; y < h; y++) { let n = 0; for (let x = 0; x < w; x++) if (opaque(p, x, y)) n++; cnt.push(n); if (n) seen.set(n, (seen.get(n) ?? 0) + 1); }
  let wide = 0, most = 0; for (const [n, k] of seen) if (k > most || (k === most && n < wide)) { wide = n; most = k; }
  const same = y => { for (let x = 0; x < w; x++) { const a = opaque(p, x, y), b = opaque(p, x - 1, y + 1); if (a !== b) return false; if (a) for (let i = 0; i < 3; i++) if (p.data[(y * w + x) * 4 + i] !== p.data[((y + 1) * w + x - 1) * 4 + i]) return false; } return true; };
  for (let y = 0; y < h - 1; y++) if (cnt[y] === wide && cnt[y + 1] === wide && same(y)) return y;
  return Math.max(0, h - 3);
}
/**
 * A spear's picture with its shaft carried on `extra` pixels: the head moved up and right by `extra`, the plain row
 * of shaft under it (`row`; shaftRow when left out) repeated `extra` times down the diagonal, and everything under
 * that row (the rest of the shaft with its wrap, the butt with its cap) where it was, at the new corner. The head and
 * the butt keep their size, and what the game drew near the hand stays near the hand. The picture runs as an item's
 * icon does: the butt at the bottom left (pictureHeadUp). -> { width, height, data }.
 */
export function lengthenShaft(p, extra, row = null) {
  if (!(extra > 0)) return p;
  const w = p.width, h = p.height, N = w + extra, out = new Uint8ClampedArray(N * (h + extra) * 4), r0 = row ?? shaftRow(p);
  const put = (x, y, o) => { if (x < 0 || x >= N || y < 0 || y >= h + extra) return; const k = (y * N + x) * 4; for (let i = 0; i < 4; i++) out[k + i] = p.data[o + i]; };
  for (let y = 0; y <= r0; y++) for (let x = 0; x < w; x++) if (opaque(p, x, y)) put(x + extra, y, (y * w + x) * 4);
  for (let k = 1; k <= extra; k++) for (let x = 0; x < w; x++) if (opaque(p, x, r0)) put(x + extra - k, r0 + k, (r0 * w + x) * 4);
  for (let y = r0 + 1; y < h; y++) for (let x = 0; x < w; x++) if (opaque(p, x, y)) put(x, y + extra, (y * w + x) * 4);
  return { width: N, height: h + extra, data: out };
}

/**
 * The picture the game draws when an item is in a hand. A spear has one of its own (<tier>_spear_in_hand.png, 32 x 32,
 * drawn by the item model spear_in_hand in every place but the inventory, the ground, a frame and a shelf); anything
 * else (a trident) is drawn here from its icon.
 */
export const heldPictureOf = item => (/(^|_)spear$/.test(String(item)) ? item + '_in_hand' : item);
/**
 * A picture turned to run as the game's item icons do: its butt at the bottom left, its head at the top right (what
 * createMinecraftSword builds from, and lengthenShaft carries on). The game's held spear runs the other way, its head
 * at the top LEFT: it is mirrored left to right, which is the same flat spear seen from its other face. A picture
 * whose wide end is at the bottom is turned end for end. One that already runs that way is given back as it is.
 */
export function pictureHeadUp(p) {
  const w = p.width, h = p.height, at = (q, x, y) => opaque(q, x, y);
  const turned = (q, f) => { const out = new Uint8ClampedArray(q.data.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [sx, sy] = f(x, y); for (let i = 0; i < 4; i++) out[(y * w + x) * 4 + i] = q.data[(sy * w + sx) * 4 + i]; } return { width: w, height: h, data: out }; };
  // the diagonal it lies along: the one its pixels reach furthest along
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(p, x, y)) { const a = x + (h - 1 - y), b = x + y; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  if (!(a1 >= a0)) return p;
  let q = b1 - b0 > a1 - a0 ? turned(p, (x, y) => [w - 1 - x, y]) : p;
  // its head: the end where it is widest across
  let lo = Infinity, hi = -Infinity; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(q, x, y)) { const a = x + (h - 1 - y); lo = Math.min(lo, a); hi = Math.max(hi, a); }
  const wide = (from, to) => { let c0 = Infinity, c1 = -Infinity; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(q, x, y)) { const a = x + (h - 1 - y); if (a < from || a > to) continue; const c = x - (h - 1 - y); c0 = Math.min(c0, c); c1 = Math.max(c1, c); } return c1 - c0; };
  const third = (hi - lo) / 3; if (wide(lo, lo + third) > wide(hi - third, hi)) q = turned(q, (x, y) => [w - 1 - x, h - 1 - y]);
  return q;
}

const _lin = c => Math.pow(c / 255, 2.2), _lum = (d, i) => .2126 * _lin(d[i]) + .7152 * _lin(d[i + 1]) + .0722 * _lin(d[i + 2]);
/** The lightest pixel of a picture: its luminance under white light (0-1; the picture's values are sRGB). */
export function pictureBrightest(p) {
  let most = 0;
  for (let i = 0; i < p.width * p.height; i++) if (p.data[i * 4 + 3] > 128) most = Math.max(most, _lum(p.data, i * 4));
  return most;
}
/**
 * A picture whose light pixels are brought down until its lightest is `brightest` (SPEAR, above): a pixel darker than
 * `knee` keeps its values, one lighter keeps its hue and its place between the knee and the lightest. A picture with
 * nothing lighter than `brightest` is given back as it is.
 */
export function tonePicture(p, { brightest = SPEAR.brightest, knee = SPEAR.knee } = {}) {
  const most = pictureBrightest(p); if (!(most > brightest)) return p;
  const out = new Uint8ClampedArray(p.data), k0 = Math.min(knee, brightest);
  for (let i = 0; i < out.length; i += 4) { if (out[i + 3] <= 128) continue; const l = _lum(out, i); if (l <= k0) continue;
    const k = (k0 + (l - k0) * (brightest - k0) / (most - k0)) / l; for (let c = 0; c < 3; c++) out[i + c] = Math.round(255 * Math.pow(_lin(out[i + c]) * k, 1 / 2.2)); }
  return { width: p.width, height: p.height, data: out };
}

/**
 * The game's spear in a rider's fist: createSpear(fig, { item, length, grip, hand, pixels, tone }) -> the prop (async).
 *   item: 'wooden_spear', 'stone_spear', 'copper_spear', 'iron_spear', 'golden_spear', 'diamond_spear',
 *   'netherite_spear' (public/assets/items): the game's held picture of it (heldPictureOf) is what is drawn. 'trident':
 *   the game's trident, from its icon. pixels: the picture itself, where there is no browser to load it (the held
 *   picture, whichever way it runs: pictureHeadUp turns it).
 *   length: SPEAR.length; 0 keeps the game's own 2.40 m. grip: the share of it behind the fist.
 *   The prop's +Y is the spear's line, y = 0 is in the fist, the butt is at -userData.behind, the point at
 *   +userData.ahead; userData.head is the head's length, userData.half the shaft's half width across its flat.
 *   tone: left out, the picture's light pixels are brought down to SPEAR.brightest (tonePicture: an iron head's white
 *   is drawn at 0.62, the wood of its shaft as the game has it); a number multiplies every colour by it (1 keeps the
 *   picture's own values). userData.tone: what the lightest pixel was multiplied by.
 * fig.props.spear is the prop, fig.props.spearTip a marker on its point. It carries userData.cavalrySpear, which
 * film/scripts/check-film-weapons.mjs asks for.
 */
export async function createSpear(fig, { item = 'iron_spear', length = SPEAR.length, grip = SPEAR.grip, hand = 'R', depth = SPEAR.depth, pixels = null, as = 'spear', metalness = SPEAR.metalness, roughness = SPEAR.roughness, tone = null } = {}) {
  const own = pictureHeadUp(pixels ?? await itemPixels(heldPictureOf(item))), src = tone == null ? tonePicture(own) : own, px = SPEAR.pixel;
  const extra = Math.max(0, Math.round((length * Math.SQRT2 / px - pictureSpan(src)) / 2)), pic = lengthenShaft(src, extra);
  const prop = await createMinecraftSword(null, item, { length: px * (pic.width - 2.5) * Math.SQRT2, depth, pixels: pic, hand, metalness, roughness });
  if (tone != null) prop.children[0].material.color.setScalar(tone);
  prop.userData.tone = tone ?? Math.min(1, SPEAR.brightest / Math.max(1e-6, pictureBrightest(own))); prop.userData.picture = heldPictureOf(item);
  const g = prop.children[0].geometry, P = g.attributes.position; g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, L = g.boundingBox.max.y - y0;
  let zs = 0, n = 0; for (let i = 0; i < P.count; i++) if (P.getY(i) < y0 + .3 * L) { zs += P.getZ(i); n++; } zs /= Math.max(1, n);
  let half = 0; for (let i = 0; i < P.count; i++) if (P.getY(i) < y0 + .3 * L) half = Math.max(half, Math.abs(P.getZ(i) - zs));
  g.translate(0, -(y0 + grip * L), -zs); g.computeBoundingBox(); g.computeBoundingSphere(); delete g.userData.heldSamples; delete g.userData.guardSamples; delete g.userData.spearShape;
  const ahead = (1 - grip) * L; let headY = ahead, tz = 0, tn = 0, headHalf = half;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i); if (Math.abs(z) > half + px * .5) { headY = Math.min(headY, y); headHalf = Math.max(headHalf, Math.abs(z)); } if (y > ahead - 1e-4) { tz += z; tn++; } }
  Object.assign(prop.userData, { cavalrySpear: true, kit: 'cineSpear', length: L, ahead, behind: grip * L, head: ahead - headY, half: Math.max(half, depth / 2), thin: depth / 2, headHalf, tipZ: tn ? tz / tn : 0, haftAt: [0, 0] });
  const tip = new T.Object3D(); tip.name = 'spear tip'; tip.position.set(0, ahead, prop.userData.tipZ); prop.add(tip);
  prop.name = as; if (fig) { fig['hand' + hand].add(prop); fig.props[as] = prop; fig.props[as + 'Tip'] = tip; }
  return prop;
}

// ------------------------------------------------------------------ holds
/**
 * Where the fist is and where the spear points, in the rider's own frame: [to his right, up, forward], the fist in
 * metres from his hips for a rider of scale 1; pole: where the elbow goes (the rig's chest frame: +x his right, +y up,
 * +z behind him); body: pose keys laid over the seat.
 *   upright   carried: the fist at the chest a hand ahead of the shoulder, the spear upright (reference 38.2 s)
 *   couch     low and level at the waist, the elbow back, the shaft under the forearm, pointing ahead outside the
 *             horse's shoulder (reference 37.4-38.7 and 39.6-39.8 s): how a spear is ridden at the gallop
 *   across    the fist brought over the horse's neck to the left of the chest, the spear out to the left (41.17-41.30 s):
 *             what a shaft sweep is made from, and a guard
 *   overhand  the fist up beside the head, the point forward and down: the wind-up of a thrust from above
 *   high      lifted over the head on a straight arm, the point up and forward (42.9-43.4 s; upright it would lie along the arm, in it)
 * The butt is a fifth of the spear behind the fist, so the couch has it over the croup and the upright carry has it
 * just over the thigh: a steeper hold with the fist lower puts the butt in the horse.
 */
export const HOLDS = Object.freeze({
  upright: { fist: [.44, .74, .40], dir: [0, 1, .05], pole: [.3, -.7, .7] },
  couch: { fist: [.42, .27, .04], dir: [0, 0, 1], pole: [.35, .3, 1], body: { lean: .08 } },
  across: { fist: [-.16, .40, .56], dir: [-1, -.2, 0], pole: [1, -.2, .3], body: { twist: -.42, tilt: .12, lean: .14 } },
  overhand: { fist: [.44, 1.02, -.12], dir: [0, -.3, 1], pole: [1, -.1, .5], body: { twist: .3, lean: -.04 } },
  high: { fist: [.36, 1.38, .04], dir: [0, .8, .6], pole: [.7, 0, .7], body: { liftR: .16 } },
});
const mixV = (a, b, k) => a.map((x, i) => lerp(x, b[i] ?? 0, k));
/**
 * Part of the way from one hold to another: the fist on a straight line, the spear turned evenly, the body's keys mixed.
 * k is used as given (ease it first). With a frame F (riderFrame) both are taken into the world first, so a hold solved
 * in the world (fistW, dirW: a spear pointed at a man) mixes with a hold of the rider's own; the answer then has fistW and dirW.
 */
export function mixHold(a, b, k, F = null) {
  k = clamp(k); if (F) { a = holdInWorld(F, a); b = holdInWorld(F, b); }
  if (k <= 0) return a; if (k >= 1) return b;
  const da = F ? a.dirW.clone().normalize() : V(...a.dir).normalize(), db = F ? b.dirW.clone().normalize() : V(...b.dir).normalize();
  const d = da.clone().applyQuaternion(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(da, db), k));
  const keys = new Set([...Object.keys(a.body ?? {}), ...Object.keys(b.body ?? {})]), body = {};
  for (const key of keys) { const x = a.body?.[key] ?? 0, y = b.body?.[key] ?? 0; body[key] = Array.isArray(x) || Array.isArray(y) ? mixV(Array.isArray(x) ? x : [0, 0, 0], Array.isArray(y) ? y : [0, 0, 0], k) : lerp(x, y, k); }
  const out = { pole: mixV(a.pole ?? [0, -.35, 1], b.pole ?? [0, -.35, 1], k), body };
  if (F) { out.fistW = a.fistW.clone().lerp(b.fistW, k); out.dirW = d; } else { out.fist = mixV(a.fist, b.fist, k); out.dir = d.toArray(); }
  return out;
}
/**
 * Lowering the spear from the carry to the couch, or lifting it back: lowerHold(k, F): k 0 is upright, 1 is couch.
 * It goes through three holds on the way (the fist stays up and out while the spear tips forward, then comes down and
 * back as the shaft levels): a straight mix of the two swings the flat of the shaft 3 cm into the upper arm a quarter
 * of the way and takes the butt by the thigh.
 */
export const LOWER = Object.freeze([HOLDS.upright,
  { fist: [.56, .66, .40], dir: [0, .92, .38], pole: [1, -.3, .5], body: { lean: .02 } },
  { fist: [.52, .52, .25], dir: [0, .7, .7], pole: [1, 0, .5], body: { lean: .04 } },
  { fist: [.50, .42, .14], dir: [0, .38, .92], pole: [.6, .3, 1], body: { lean: .06 } },
  HOLDS.couch]);
export function lowerHold(k, F = null) { return mixVia(LOWER, k, F); }
/** From the first hold of a list to its last through the others, each stretch the same share of k (ease k first; no stop on the way). */
export function mixVia(holds, k, F = null) { const x = clamp(k) * (holds.length - 1), i = Math.min(holds.length - 2, Math.floor(x)); return mixHold(holds[i], holds[i + 1], x - i, F); }
/** A hold with its fist and its line in the world (fistW, dirW), for a rider whose frame is F; what it already has in the world is kept. */
export function holdInWorld(F, h) { return h.fistW && h.dirW ? h : { ...h, fistW: h.fistW ?? framePoint(F, h.fist), dirW: h.dirW ?? frameWay(F, h.dir) }; }
/**
 * The rider's frame from his seat keys (cineRide.seatRider): his hips in the world, his right, up and forward, his scale.
 * He banks with his horse in a turn (the seat's `roll`), and the frame with him: a spear carried upright stays beside
 * his head through a wheel, not through it.
 */
export function riderFrame(q, fig) {
  const o = q._seat?.hipsW ? q._seat.hipsW.clone() : V(q.x ?? 0, (q.y ?? 0) + (fig.legLen ?? .75) * (fig.baseScale ?? 1), q.z ?? 0);
  const Q = new T.Quaternion().setFromEuler(new T.Euler(0, q.yaw ?? 0, q.roll ?? 0, 'YXZ'));
  return { o, r: V(1, 0, 0).applyQuaternion(Q), u: V(0, 1, 0).applyQuaternion(Q), f: V(0, 0, -1).applyQuaternion(Q), s: fig.baseScale ?? 1 };
}
/** A place given in a rider's frame ([right, up, forward] m from his hips, for scale 1), in the world; and a direction. */
export const framePoint = (F, [r, u, f]) => F.o.clone().addScaledVector(F.r, r * F.s).addScaledVector(F.u, u * F.s).addScaledVector(F.f, f * F.s);
export const frameWay = (F, [r, u, f]) => V().addScaledVector(F.r, r).addScaledVector(F.u, u).addScaledVector(F.f, f).normalize();
/** A world direction in a rider's frame: [right, up, forward]. */
export const wayInFrame = (F, d) => [d.dot(F.r), d.dot(F.u), d.dot(F.f)];

/**
 * Turn the hand so the spear lies along `dir` (a world direction), after the figure is posed. The flat of the head
 * stands upright when the spear points ahead or up (seen whole from the side) and faces ahead when it points across
 * (seen whole from ahead). The fist block follows the hand where the figure has turning fists (ironFigure.wristFists).
 */
export function aimSpear(fig, dir, F = null, { hand = 'R' } = {}) {
  const h = fig['hand' + hand]; h.parent.updateWorldMatrix(true, false);
  const Y = dir.clone().normalize(), right = F?.r ?? V(1, 0, 0), fwd = F?.f ?? V(0, 0, -1), c = right.dot(Y);
  let X = right.clone().addScaledVector(fwd, c * c); X.addScaledVector(Y, -X.dot(Y));
  if (X.lengthSq() < 1e-6) { X = fwd.clone(); X.addScaledVector(Y, -X.dot(Y)); }
  X.normalize(); const Z = X.clone().cross(Y);
  const qw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)), pq = h.parent.getWorldQuaternion(new T.Quaternion());
  h.quaternion.copy(pq.invert().multiply(qw));
  const f = fig.userData.fists?.[hand]; if (f) f.mesh.quaternion.copy(h.quaternion).multiply(f.rest);
  h.updateWorldMatrix(false, true);
}
/**
 * Seat a rider with his spear in a hold: rideWithSpear(mount, state, hold, { path, hands, extra, ... }) ->
 * { q, fist, dir, frame }. mount: cineRide.createMount's; hold: one of HOLDS, a mixHold, the same with fistW and dirW
 * (world: a fist put where a solved blow needs it, a spear pointed at a man), or a function of the rider's frame that
 * gives one (F => mixHold(HOLDS.couch, { ...HOLDS.couch, dirW: toHisChest }, k, F)). The reins are in the left fist
 * unless `hands` says otherwise. The horse is posed, the rider seated, the right fist put by the arm's IK, the hand
 * turned to the line. hold.board: { centre, out } (his frame) or { centreW, outW } (world): the board on his other arm
 * held with its middle there and its face that way (boardFist, faceBoard); give hands: 'none' with it.
 */
export function rideWithSpear(mount, st, hold, o = {}) {
  const { horse, rider } = mount; horse.pose(st);
  const keys = extra => (mount.keys ? mount.keys(st, { hands: 'left', ...o, extra }) : seatRider(horse, rider, st, { hands: 'left', ...o, extra }));
  if (typeof hold === 'function') hold = hold(riderFrame(keys(o.extra ?? {}), rider));
  const q = keys({ ...(hold.body ?? {}), ...(o.extra ?? {}) });
  const F = riderFrame(q, rider), fist = hold.fistW ? hold.fistW.clone() : framePoint(F, hold.fist), dir = hold.dirW ? hold.dirW.clone().normalize() : frameWay(F, hold.dir);
  q.ikR = fist.toArray(); q.poleR = hold.pole ?? [.3, 0, 1]; q.wristR = [0, 0, 0]; q.keepIn = true;
  // a board on the other arm, turned to what comes (hold.board: its middle and the way its face looks, in his frame or the world)
  let out = null;
  if (hold.board && rider.props?.shield) { const B = hold.board; out = B.outW ? B.outW.clone().normalize() : frameWay(F, B.out); const c = B.centreW ? B.centreW.clone() : framePoint(F, B.centre); q.ikL = boardFist(rider.props.shield, c, out, F.s).toArray(); q.poleL = B.pole ?? [-.5, -.6, .6]; q.wristL = [0, 0, 0]; }
  mount.put(q); rider.updateMatrixWorld(true); aimSpear(rider, dir, F); if (out) faceBoard(rider, out);
  return { q, fist, dir, frame: F, out };
}

/** Where the fist behind a board is when the board's middle is at `centre` and its face looks along `out` (world). */
export const boardFist = (shield, centre, out, scale = 1) => centre.clone().addScaledVector(out, -((shield.userData.face ?? .185) - .03) * scale);
/**
 * Turn the board hand so the board's face looks along `out` (a world direction: at the point or the shaft that comes),
 * its top up, after the figure is posed. The fist block follows where the figure has turning fists.
 */
export function faceBoard(fig, out, { up = V(0, 1, 0), hand = 'L' } = {}) {
  const h = fig['hand' + hand], sh = fig.props.shield; if (!sh) return; h.parent.updateWorldMatrix(true, false);
  const Y = out.clone().normalize().negate(); let Z = up.clone().addScaledVector(Y, -up.dot(Y)); if (Z.lengthSq() < 1e-6) Z = V(0, 0, 1).addScaledVector(Y, -Y.z); Z.normalize().negate();
  const X = Y.clone().cross(Z).normalize(), qw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, X.clone().cross(Y)));
  h.quaternion.copy(h.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(qw).multiply(sh.quaternion.clone().invert()));
  const f = fig.userData.fists?.[hand]; if (f) f.mesh.quaternion.copy(h.quaternion).multiply(f.rest);
  h.updateWorldMatrix(false, true);
}

// ------------------------------------------------------------------ what a paused frame shows
const boxSd = (p, min, max) => {
  const dx = Math.max(min[0] - p.x, 0, p.x - max[0]), dy = Math.max(min[1] - p.y, 0, p.y - max[1]), dz = Math.max(min[2] - p.z, 0, p.z - max[2]), out = Math.hypot(dx, dy, dz);
  return out > 0 ? out : -Math.min(p.x - min[0], max[0] - p.x, p.y - min[1], max[1] - p.y, p.z - min[2], max[2] - p.z);
};
/** Where a segment a-b (in a box's own space) is inside the box: [t0, t1] along it (may lie outside 0..1), or null. */
const clip = (a, b, min, max) => {
  let t0 = -Infinity, t1 = Infinity; const A = [a.x, a.y, a.z], D = [b.x - a.x, b.y - a.y, b.z - a.z];
  for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-9) { if (A[i] < min[i] || A[i] > max[i]) return null; continue; } let u = (min[i] - A[i]) / D[i], w = (max[i] - A[i]) / D[i]; if (u > w) [u, w] = [w, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, w); if (t0 > t1) return null; }
  return [t0, t1];
};
const _s = new T.Vector3();
/** A figure's body as boxes (cineBodies.holderVolumes), each with the scale of its part. */
export function bodyBoxes(fig) { fig.updateMatrixWorld(true); const vols = holderVolumes(fig) ?? []; for (const v of vols) v.scale = v.o.getWorldScale(_s).x; return vols; }
/** A horse's solids (cineRide: barrel, neck, head) as the same kind of boxes. */
export function horseBoxes(horse) { horse.updateMatrixWorld(true); return horse.solids().map(S => ({ name: S.name, o: S.part, min: S.min, max: S.max, inv: new T.Matrix4().copy(S.part.matrixWorld).invert(), scale: S.part.getWorldScale(_s).x })); }
/**
 * The spear a figure holds (or a bare spear), in the world, as it is posed: its butt, its fist, where the head starts,
 * its point, the end of its axis (`end`: a head drawn off the shaft's middle has its point beside it), its direction,
 * and its lengths in the world's metres (a tall figure's spear is longer by his scale).
 */
export function spearLine(fig, as = 'spear') {
  const p = fig.props?.[as] ?? fig, U = p.userData; p.updateWorldMatrix(true, false); const k = p.getWorldScale(_s).y;
  return { prop: p, grip: p.localToWorld(V(0, 0, 0)), butt: p.localToWorld(V(0, -U.behind, 0)), head: p.localToWorld(V(0, U.ahead - U.head, 0)), tip: p.localToWorld(V(0, U.ahead, U.tipZ ?? 0)), end: p.localToWorld(V(0, U.ahead, 0)), dir: V(0, 1, 0).transformDirection(p.matrixWorld), ahead: U.ahead * k, behind: U.behind * k, headLen: U.head * k, half: U.half * k };
}
/**
 * The point in a body: pointIn(attacker, defender, { parts }) -> { part, depth, through, point, tip }.
 * depth (m): how far the point is inside the part along the spear's own line (3-7 cm is a point that has reached a
 * chest); 0 or less: how far short it is on that line; -Infinity: the line misses the part. through: the line has left
 * the part again before the point (out of his back). point: where it went in.
 */
export function pointIn(atk, def, { parts = ['chest', 'torso'], as = 'spear' } = {}) {
  const L = spearLine(atk, as), len = L.grip.distanceTo(L.tip); let best = { part: null, depth: -Infinity, through: false, point: null, tip: L.tip };
  for (const v of bodyBoxes(def)) {
    if (!parts.includes(v.name)) continue;
    const a = L.grip.clone().applyMatrix4(v.inv), b = L.tip.clone().applyMatrix4(v.inv), c = clip(a, b, v.min, v.max); if (!c || c[1] < 0) continue;
    const depth = (Math.min(1, c[1]) - c[0]) * len, short = c[0] > 1, d = short ? -(c[0] - 1) * len : depth;
    if (d > best.depth) best = { part: v.name, depth: d, through: !short && c[1] < 1 - 1e-6, point: L.grip.clone().lerp(L.tip, c[0]), tip: L.tip };
  }
  return best;
}
/** A board as a box in the shield's own space (minecraftWeapons.createMinecraftShield: its outward face at y = -face, its height along z). */
const boardBox = (shield, { half = [.31, .47], thick = .06 } = {}) => { const f = shield.userData.face ?? .185; shield.updateWorldMatrix(true, false); return { name: 'board', o: shield, min: [-half[0], -f, -half[1]], max: [half[0], -f + thick, half[1]], inv: new T.Matrix4().copy(shield.matrixWorld).invert(), scale: shield.getWorldScale(_s).x }; };
/**
 * The point on a board: pointOnBoard(attacker, defender, { half, thick }) -> { depth, over, outside, point }.
 * depth (m): how far the point is past the board's outward face (0-3 cm is a point caught on it; less than 0: short of
 * it; more: through it). over: the point is within the board's outline. outside: the spear comes at its face, not from behind.
 */
export function pointOnBoard(atk, def, o = {}) {
  const L = spearLine(atk, o.as), B = boardBox(def.props.shield, o), tip = L.tip.clone().applyMatrix4(B.inv), grip = L.grip.clone().applyMatrix4(B.inv);
  return { depth: (tip.y - B.min[1]) * B.scale, over: Math.abs(tip.x) <= B.max[0] && Math.abs(tip.z) <= B.max[2], outside: grip.y < B.min[1], point: L.tip };
}
/**
 * The spear's own shape: the corners of its pixels, in the prop's own space (the spear along Y, its picture in the YZ
 * plane, `userData.thin` thick each way along X). A spear made from the game's item is a flat picture, about 15 cm
 * wide and 5 cm thick on a 2.7 m shaft, not a round bar: what it touches is read from these corners, whichever way
 * the flat is turned (aimSpear stands it upright). Kept on the geometry.
 */
export function spearShape(prop) {
  const g = prop.children[0].geometry;
  if (!g.userData.spearShape) {
    const P = g.attributes.position, seen = new Set(), pts = [];
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), key = `${Math.round(x * 2e3)},${Math.round(y * 2e3)},${Math.round(z * 2e3)}`; if (!seen.has(key)) { seen.add(key); pts.push(new T.Vector3(x, y, z)); } }
    g.userData.spearShape = pts;
  }
  return g.userData.spearShape;
}
const _w = new T.Vector3(), _c = new T.Vector3();
/** The deepest of the spear's corners in a set of boxes, from `from` to `to` along it (m from the fist): depth over 0 is inside by that much, under 0 is how near it comes. */
const shaftOnBoxes = (L, boxes, { from = 0, to = L.ahead, mid = false } = {}) => {
  const p = L.prop, pts = spearShape(p), k = L.ahead / p.userData.ahead, mw = p.matrixWorld;
  let best = { part: null, depth: -Infinity, at: 0, wood: false, point: null };
  // (a box the whole spear cannot reach is left out)
  const reach = boxes.filter(v => { if (!v.o) return true; _c.set((v.min[0] + v.max[0]) / 2, (v.min[1] + v.max[1]) / 2, (v.min[2] + v.max[2]) / 2); v.o.localToWorld(_c); return _c.distanceTo(L.grip) < Math.max(L.ahead, L.behind) + .5 * Math.hypot(v.max[0] - v.min[0], v.max[1] - v.min[1], v.max[2] - v.min[2]) * (v.scale ?? 1) + .5; });
  if (!reach.length) return best;
  for (const q of pts) {
    const u = q.y * k; if (u < from || u > to) continue;
    // (mid: the place between the picture's two faces too, for something as thin as the picture itself, which a corner on a face only touches)
    for (let pass = 0; pass < (mid && q.x > 0 ? 2 : 1); pass++) {
      if (pass) _w.set(0, q.y, q.z).applyMatrix4(mw); else _w.copy(q).applyMatrix4(mw);
      for (const v of reach) { const depth = -boxSd(_s.copy(_w).applyMatrix4(v.inv), v.min, v.max) * v.scale; if (depth > best.depth) best = { part: v.name, depth, at: u, wood: u < L.ahead - L.headLen, point: _w.clone() }; }
    }
  }
  return best;
};
/** A spear's shaft as one box in the prop's own space: as wide as its picture, as thick as it is, from the butt to where the head starts. */
const shaftSlab = L => { const p = L.prop, U = p.userData; if (!U.slab) { let z0 = Infinity, z1 = -Infinity, x1 = 0; for (const q of spearShape(p)) { if (q.y > U.ahead - U.head) continue; z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); x1 = Math.max(x1, Math.abs(q.x)); } U.slab = { min: [-x1, -U.behind, z0], max: [x1, U.ahead - U.head, z1] }; }
  return { name: 'shaft', o: p, min: U.slab.min, max: U.slab.max, inv: new T.Matrix4().copy(p.matrixWorld).invert(), scale: L.ahead / U.ahead }; };
/**
 * The shaft on a body: shaftOn(attacker, defender, { parts }) -> { part, depth, at, wood, point }.
 * depth (m): how far the spear's own surface (spearShape: the flat picture as it is turned) is into the part where it
 * is deepest (0-4 cm is a shaft that lies on him; under 0: it does not touch, by that much; more than the shaft's
 * thickness: it is through him). at: how far along the spear from the fist (m). wood: that place is on the shaft, not
 * on the head. Read ahead of the fist.
 */
export function shaftOn(atk, def, { parts = ['chest', 'torso'], as = 'spear' } = {}) { return shaftOnBoxes(spearLine(atk, as), bodyBoxes(def).filter(v => parts.includes(v.name))); }
/**
 * The shaft on a board: as shaftOn, against the defender's shield. { from, to }: the part of the spear that is read
 * (m from the fist; from the fist to the point unless given); { wood: true }: not its head (a point that rests on a
 * board is read by pointOnBoard).
 */
export function shaftOnBoard(atk, def, o = {}) { const L = spearLine(atk, o.as); return shaftOnBoxes(L, [boardBox(def.props.shield, o)], { from: o.from ?? 0, to: o.wood ? L.ahead - L.headLen : o.to ?? L.ahead }); }
/**
 * Two spears: shaftGap(a, b) -> { gap, at: [ua, ub], point }. gap (m): between the two shafts' own surfaces where they
 * are nearest (0 or a little under: they touch, a parry; over 0: apart; well under 0: one is through the other). Each
 * spear's corners, its head's too, against the other's shaft as a box (the flat pictures as they are turned, not
 * round bars): a point knocked aside by a shaft is read, two heads against each other are not. at: how far along each
 * from its fist.
 */
export function shaftGap(a, b, { as = 'spear' } = {}) {
  const A = spearLine(a, as), B = spearLine(b, as), all = L => ({ from: -L.behind - 1, to: L.ahead + 1, mid: true });
  const ab = shaftOnBoxes(A, [shaftSlab(B)], all(A)), ba = shaftOnBoxes(B, [shaftSlab(A)], all(B)), first = ab.depth >= ba.depth, best = first ? ab : ba;
  if (!best.point) return { gap: Infinity, at: [0, 0], point: null };
  const O = first ? B : A, uo = best.point.clone().sub(O.grip).dot(O.dir);   // (where that corner is along the other spear)
  return { gap: -best.depth, at: first ? [ab.at, uo] : [uo, ba.at], point: best.point };
}
/**
 * A spear through what it must not pass through: spearClear(fig, { horses, others, margin }) -> [{ with, part, depth }]
 * (empty: clear). Its holder's body (not the arm that holds it below the elbow, whose fist is round it), each horse's
 * barrel, neck and head, and each other figure, where the spear's own surface (spearShape: shaft, butt and head) is
 * more than `margin` (0.02 m) inside. depth: how far inside; at: where along the spear from the fist.
 */
export function spearClear(fig, { horses = [], others = [], margin = .02, as = 'spear', hand = 'R' } = {}) {
  const L = spearLine(fig, as), out = [], all = { from: -L.behind - 1, to: L.ahead + 1 };
  const test = (who, boxes) => { const b = shaftOnBoxes(L, boxes, all); if (b.depth > margin) out.push({ with: who, part: b.part, depth: +b.depth.toFixed(3), at: +b.at.toFixed(2) }); };
  test(fig.name, bodyBoxes(fig).filter(v => v.name !== 'fore' + hand));
  for (const h of horses) test(h.name, horseBoxes(h));
  for (const f of others) test(f.name, bodyBoxes(f));
  return out;
}

/**
 * A thrown or falling man through what he must not pass through: bodyClear(fig, { horses, others, margin }) ->
 * [{ with, part, depth }] (empty: clear). The corners, edge middles and middle of each of his boxes against each horse's
 * solids and each other figure's boxes: `depth` (m) is how far the deepest of them is inside. (A man swept from his
 * saddle goes over his own horse's quarters and beside the other horse, never through either.)
 */
export function bodyClear(fig, { horses = [], others = [], margin = .04 } = {}) {
  const out = [], mine = bodyBoxes(fig), pts = [];
  for (const v of mine) for (const x of [0, .5, 1]) for (const y of [0, .5, 1]) for (const z of [0, .5, 1]) pts.push({ part: v.name, p: v.o.localToWorld(V(v.min[0] + (v.max[0] - v.min[0]) * x, v.min[1] + (v.max[1] - v.min[1]) * y, v.min[2] + (v.max[2] - v.min[2]) * z)) });
  const test = (who, boxes) => { let best = null; for (const b of boxes) for (const s of pts) { const d = -boxSd(_s.copy(s.p).applyMatrix4(b.inv), b.min, b.max) * b.scale; if (d > margin && (!best || d > best.depth)) best = { with: who, part: `${s.part} in ${b.name}`, depth: +d.toFixed(3) }; } if (best) out.push(best); };
  for (const h of horses) test(h.name, horseBoxes(h));
  for (const f of others) test(f.name, bodyBoxes(f));
  return out;
}

/**
 * The rule film/scripts/check-film-weapons.mjs keeps (the same test is written out there, in the page): a spear is
 * allowed only when it is this kit's (userData.cavalrySpear) and its holder is in a saddle on this frame: his mount
 * (cineRide.finishSeat sets fig.userData.mount; a fall or a dismount clears it) is shown and his hips are on it.
 */
export function mountedSpear(fig, as = 'spear') {
  const p = fig?.props?.[as], h = fig?.userData?.mount; if (!p?.userData?.cavalrySpear || !h || h.visible === false || !h.seatWorld) return false;
  fig.updateWorldMatrix(true, true); return fig.hips.getWorldPosition(V()).distanceTo(h.seatWorld()) < .6 * (h.size ?? 1) + .3;
}

// ------------------------------------------------------------------ thrown from the saddle
/**
 * A rider thrown out of his saddle by a shaft across his body or a heavy blow on his board: up and back, turning over
 * backwards in the air, down on his back, a slide, and he lies. It is a throw, so it carries him: give it the way he
 * goes. (A point in a regular rider's body is not this: that is cineRide.unseat, a fall where he is struck.)
 *   throwRider(horse, rider, path, { at, vel: [vx, vy, vz], flips, slide, groundAt, seat }) -> fall(t)
 *   at: the frame he is struck (s). vel: his hips' speed as he leaves the saddle, in the world (m/s): for a man swept off
 *   by a rider who passes him, about three quarters of that rider's speed along that rider's way, and 3-4 m/s up
 *   (the reference: 1 m over his saddle, 9 frames after the blow). flips: whole turns backwards before the quarter turn
 *   that lays him on his back (1: the reference turns him over about 200 degrees in 9 frames). slide: seconds on the ground.
 * The answer is cineRide.unseat's: null before `at`, then pose keys with their own place and `_fall`; fall.at, .land,
 * .rest, .spot, .vel, .events, .kind ('throw'). Pose him with them and call cineRide.finishFall(rider, q).
 * Real gravity: from a saddle 1.8 m up with 3.5 m/s up he is in the air about a second.
 */
export function throwRider(horse, rider, path, { at, vel = [0, 3.5, 0], flips = 1, slide: tSlide = .8, groundAt = () => 0, seat: seatOpt = {} } = {}) {
  const st0 = path.at(at), s = rider.baseScale ?? 1, L = ((rider.legLen ?? .75) + (rider.spec?.hipLift ?? 0)) * s, g = 9.8;
  horse.pose(st0); const q0 = seatRider(horse, rider, st0, { path, ...seatOpt }), h0 = q0._seat.hipsW.clone();
  const [vx, vy, vz] = vel, rest = .17 * s, G0 = groundAt(h0.x, h0.z), tAir = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(.1, h0.y - G0 - rest))) / g, land = at + tAir;
  const vL = Math.hypot(vx, vz), n = vL || 1, restAt = land + tSlide, slid = vL * tSlide * .3, total = PI / 2 + 2 * PI * flips;
  const hips = t => { const u = Math.min(t, land) - at, d = t > land ? slid * (1 - (1 - clamp((t - land) / tSlide)) ** 2) : 0, x = h0.x + vx * u + vx / n * d, z = h0.z + vz * u + vz / n * d, since = (t - land) * FPS;
    const y = t < land ? h0.y + vy * u - g * u * u / 2 : groundAt(x, z) + rest + .16 * s * Math.exp(-since / 3.2) * Math.abs(Math.sin(since / 7 * PI)); return V(x, y, z); };
  const SEAT = { legL: q0.legL, legR: q0.legR, kneeL: q0.kneeL, kneeR: q0.kneeR, legLz: q0.legLz, legRz: q0.legRz };
  const AIR = { legL: 1.0, legR: .55, kneeL: .7, kneeR: 1.0, legLz: -.3, legRz: .3, armL: [2.1, -.95], armR: [2.3, .9], elbowL: .3, elbowR: .25, headPitch: -.4, spine: -.2 };
  const TUCK = { legL: 1.25, kneeL: 1.3, legR: .95, kneeR: 1.1, legLz: -.16, legRz: .16, armL: [1.1, -.6], elbowL: 1.1, armR: [.9, .5], elbowR: 1.2, headPitch: .3, spine: .25 };
  const DOWN = { legL: .28, kneeL: .5, legR: -.04, kneeR: .1, legLz: -.14, legRz: .1, armL: [.05, -1.15], elbowL: .12, armR: [.08, .7], elbowR: .2, headPitch: -.06, headYaw: .3, twist: .08, spine: 0 };
  const mix = (a, b, k) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(key => { const x = a[key] ?? (Array.isArray(b[key]) ? b[key].map(() => 0) : 0), y = b[key] ?? (Array.isArray(x) ? x.map(() => 0) : 0); return [key, Array.isArray(x) ? x.map((v, i) => lerp(v, y[i] ?? 0, k)) : lerp(x, y, k)]; }));
  const fall = t => {
    if (t < at) return null;
    const u = t - at, inAir = t < land, k = clamp(u / tAir), h = hips(t), fr = u * FPS, left = (land - t) * FPS;
    // he turns over backwards at an even rate from the blow to the ground (the bar he met turns him), and comes down on his back
    const fly = -total * clamp(k * 1.02), sinceLand = (t - land) * FPS;
    const limbs = inAir ? (fr < 5 ? mix(SEAT, AIR, ease(fr / 5)) : left > 7 ? mix(AIR, TUCK, ease((fr - 5) / 7)) : mix(TUCK, AIR, ease((7 - left) / 6))) : mix(AIR, DOWN, ease(sinceLand / 7));
    const e = new T.Euler(-fly, st0.yaw, 0, 'YXZ'), up = V(0, 1, 0).applyEuler(e), root = h.clone().addScaledVector(up, -L);
    return { x: root.x, y: root.y, z: root.z, yaw: st0.yaw, fly: inAir ? fly : -PI / 2, roll: 0, phase: 0, stride: 0, ...limbs, airborne: inAir, skid: !inAir && t < restAt, _fall: { roll: 0, at, land, rest: restAt, kind: 'throw', lying: t >= restAt, hips: h } };
  };
  fall.at = at; fall.land = land; fall.rest = restAt; fall.kind = 'throw'; fall.vel = [vx, vz]; fall.up = vy; fall.apex = h0.y + vy * vy / (2 * g) - G0;
  { const h = hips(restAt + 1); fall.spot = [h.x, groundAt(h.x, h.z), h.z]; }
  { const h = hips(land); fall.events = [{ t: land, kind: 'land', at: [h.x, groundAt(h.x, h.z), h.z], dir: [vx / n, vz / n], strength: 1.3, n: 20, low: .3, back: .2, size: .7 }, { t: land + .15, kind: 'skid', at: [h.x + vx / n * slid * .5, groundAt(h.x, h.z), h.z + vz / n * slid * .5], dir: [vx / n, vz / n], strength: .8, n: 10, low: .25, back: 0, size: .5 }]; }
  return fall;
}

// ------------------------------------------------------------------ a spear out of a struck man's fist
/**
 * The spear a struck rider held leaves his fist, turns in the air and comes down: standing in the ground on its butt,
 * its head up, leaning (the reference, 40.97 s on), or lying flat.
 *   dropSpear(prop, { root, poseAt, at, vel: [vx, vy, vz], groundAt, stands, lean, turns, toward }) -> drop(t)
 *   prop: his spear (fig.props.spear); root: what the loose copy is added to; poseAt(at): poses him as he is on that
 *   frame (called once, when the drop is first asked for); vel: the speed it leaves with (m/s, world); stands: true
 *   (default) on its butt, 0.14 m of it in the ground, leaning `lean` rad from upright the way it flew (or `toward`,
 *   [x, z]); turns: whole turns in the air (1).
 * drop(t): before `at` it does nothing; from then on the spear in the fist is hidden and the copy is shown where it
 * is. drop.ready() makes it ready, drop.hide() puts the copy away (a scene that is posed again from an earlier time),
 * drop.land the time it comes down, drop.spot() where.
 */
export function dropSpear(prop, { root, poseAt, at, vel = [0, 1, 0], groundAt = () => 0, stands = true, lean = .5, turns = 1, toward = null } = {}) {
  const loose = prop.clone(); loose.name = 'loose ' + (prop.name || 'spear'); loose.userData = { ...prop.userData, cavalrySpear: false, loose: true }; loose.visible = false; root.add(loose);
  const U = prop.userData, g = 9.8; let p0 = null, q0, sc, p1, q1, tb, axis, angle;
  const prep = () => {
    poseAt(at); prop.updateWorldMatrix(true, false); p0 = prop.getWorldPosition(V()); q0 = prop.getWorldQuaternion(new T.Quaternion()); sc = prop.getWorldScale(V());
    const n = Math.hypot(vel[0], vel[2]) || 1, way = toward ? V(toward[0], 0, toward[1]).normalize() : V(vel[0] / n, 0, vel[2] / n);
    // where it ends: on its butt, leaning the way it flew; or flat on the ground along that way, its flat down
    const Y = stands ? V(0, Math.cos(lean), 0).addScaledVector(way, Math.sin(lean)) : way.clone(), X = stands ? V(0, 1, 0).cross(way).normalize() : V(0, 1, 0), Z = X.clone().cross(Y).normalize();
    q1 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z));
    const yEnd = y => groundAt(p0.x, p0.z) + (stands ? (U.behind - .14) * sc.y * Math.cos(lean) : U.half * sc.y + .012);
    tb = (vel[1] + Math.sqrt(vel[1] * vel[1] + 2 * g * Math.max(.05, p0.y - yEnd()))) / g;
    p1 = V(p0.x + vel[0] * tb, 0, p0.z + vel[2] * tb); p1.y = groundAt(p1.x, p1.z) + (stands ? (U.behind - .14) * sc.y * Math.cos(lean) : U.half * sc.y + .012);
    const rel = q0.clone().invert().multiply(q1); angle = 2 * Math.acos(clamp(rel.w, -1, 1)); const sn = Math.sqrt(Math.max(1e-12, 1 - rel.w * rel.w)); axis = sn < 1e-5 ? V(1, 0, 0) : V(rel.x / sn, rel.y / sn, rel.z / sn);
  };
  const _q = new T.Quaternion();
  const drop = t => {
    if (t < at) return false; if (!p0) prep();
    prop.visible = false; loose.visible = true; const u = Math.min(t - at, tb), k = u / tb;
    loose.position.set(p0.x + vel[0] * u, t - at >= tb ? p1.y : Math.max(p1.y, p0.y + vel[1] * u - g * u * u / 2), p0.z + vel[2] * u);
    loose.quaternion.copy(q0).multiply(_q.setFromAxisAngle(axis, (angle + 2 * PI * turns) * k)); if (k >= 1) loose.quaternion.copy(q1);
    // it rocks once as it sticks
    if (stands && t - at > tb) { const w = (t - at - tb) * FPS; loose.quaternion.multiply(_q.setFromAxisAngle(V(1, 0, 0), .09 * Math.exp(-w / 5) * Math.sin(w / 3 * PI))); }
    loose.scale.copy(sc); loose.updateMatrixWorld(true); return true;
  };
  drop.ready = () => { if (!p0) prep(); }; drop.hide = () => { loose.visible = false; }; drop.loose = loose;
  Object.defineProperty(drop, 'land', { get: () => { if (!p0) prep(); return at + tb; } }); drop.spot = () => { if (!p0) prep(); return p1.toArray(); };
  return drop;
}
