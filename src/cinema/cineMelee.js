// The fight as a scene (film/guides/FIGHT_SCENES.md): several fighters at once, on the sword fight of cineSwordFight.js
// (one attacker, one blow, one target, right on any paused frame) and the body-acting tools of cineActing.js.
// A film gets, by one call each:
//   axeKit(fig, { hand, shield })          an axe fighter's guards, blows (chop, hew, bash) and takes: the head arrives
//                                          edge first, the haft across the way the head travels (never a poke)
//   markAxe(fig, length)                   where an axe's head and edge are, for contact
//   headContact(a, b, { on })              how an axe's edge meets a body or a board; bladeGap(a, b): blade against blade
//   stand(attacker, pose, target, pose, o) a pair stood for a blow, cheaply (aimed by one measure, not by a search)
//   createPair(a, b, { kits, start, script, play })   a pair as an object: exchanges as data -> both performances,
//                                          its contacts, where it is, each man's state, its own clock (hit-stops)
//   createMelee({ pairs, loose })          several pairs on one ground: who is posed by which pair when (a fighter is
//                                          handed from one opponent to the next), everybody's place, every contact
//   gauntlet(hero, foes, o)                one against several: opponents who come at offsets and from different sides
//   bakePair(pair, o), createBackdrop(o)   background pairs that go on fighting cheaply: real exchanges baked once and
//                                          played as instanced copies at offset phases (crowdOf: the instanced figure)
//   relay(melee, steps)                    the action handed on, as data, and checked
//   createBreakable(scene, o)              a fence, barrels, a low wall, a board: broken on a frame, broken ever after
//   struckShot, whipTo, sharpOn, smearWindow   the lens for a melee, from the camera skill's tools
//   auditMelee({ ... })                    what a viewer would name: a blow in the air, an idle fighter, two pairs in one
//                                          pose, a fighter through a fighter, a man who is down and up again, a dead relay
// The numbers are the references', read at 30 fps (outputs/skill-tests/fight-scenes/round-01/REFERENCE.md).
import * as T from 'three';
import * as A from './cineActing.js';
import * as S from './cineSwordFight.js';
import { hitStop, frameFor, framedShot, pushIn, whipIn, smearOf } from './cineCamera.js';

export const FPS = 30;
const PI = Math.PI, F = 1 / FPS;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const heightOf = fig => (fig.height ?? 2) * (fig.baseScale ?? 1);
const handOf = fig => (fig.props?.weapon?.parent === fig.handL ? 'L' : 'R');
const add = A.addPose;
/** What a blow at a body is for: his chest, his hips or his head (whichever it meets first: a man in a low guard has his head where a standing man's chest is). */
export const BODY_PARTS = ['chest', 'hips', 'head'];

/**
 * The references' numbers for a fight of many (REFERENCE.md, "What a builder should take from this"). Each limit of
 * auditMelee stands beside the measurement it comes from.
 */
export const MELEE_LIMITS = {
  wait: 54,          // frames between two contacts of one fight at most (1.8 s): "something happens every 1.2-1.8 s" (the older study of FR, FIGHT_SCENES.md section 1); in FR 10:07-10:09 the contacts are 18 and 35 frames apart
  idle: 15,          // frames a fighter inside a fight may be still (hands, head and hips under 0.4 cm a frame): half a second. The references: nobody in a fight is still for 15 frames but in a hold on a face (FR 10:46.2: the pair behind her hip acts a wind-up, a blow and a fall in 20)
  samePose: 4,       // frames of one loop two background pairs must be apart at least, when they play the same loop on the same frame (the references: no two fighters in one pose in any frame read)
  apart: .5,         // m between the middles (hips, level) of two fighters who are not in a declared contact with each other: under it one is inside the other (a body is 0.5 m wide)
  touch: .05,        // m an axe's edge may be short of what it is for (cineSwordFight's limit for a blade)
  poke: 20,          // degrees: an axe whose haft is within this of the striking arm's line on the contact frame, with the haft itself over 2 cm inside what it strikes, is swung like a sword's thrust: a poke (PI 39.87: the head's edge is on the board)
  relayIn: 15,       // frames after a relay's cut by which the fight it cuts to has a contact (FR 10:07.17-10:09.13: a whip of 4-5 frames, the contact 3-6 frames after it lands; 9:55.90: 11 frames after the cut)
  relayMove: .25,    // m the fastest hand of the fight it cuts to travels in the 6 frames after the cut: it starts on action
  elbow: 20,         // degrees (cineSwordFight's)
  lead: .2,          // the least an axe's edge may lead its head's travel on the frame it lands (edge . travel, 1 = square on; the test's chops and hews: 0.61-0.92)
};

// ------------------------------------------------------------------ axes: a head, not a point
/**
 * The game's axe sprites (public/assets/items/*_axe.png, extruded by minecraftWeapons.js along the grip's +Y, the sprite
 * in the grip's Y-Z plane): the head reaches 0.80 of `length`, its cutting edge is on the grip's +Z side, 0.20 of the
 * length out from the haft's line at 0.76 of the length. markAxe(fig, length) notes that on the weapon: the way the
 * edge faces as a unit vector in the weapon's own frame (userData.edge = [0, 0, 1]: what film/README.md guideline 6
 * and the grips check read; userData.edgeDir is the same, kept), the edge as three points in that frame
 * (userData.edgeLine), fig.props.tip at the top of the head and fig.props.head at the middle of the edge. Call it
 * after the axe is put in the hand.
 * WHICH WAY ROUND (the user, 2026-11-27, of an axe in another test: "why the axe is hold is the reverse way?"): the
 * handle in the fist, the edge forward and down in a carry and away from the holder, leading the head's travel in a
 * blow, the same for the left hand. axeKit writes every pose with the broad face of the head to the side (`flat`),
 * so the edge is in the plane of the swing; a left-handed kit is the right-handed one mirrored, which keeps the edge
 * forward and down. auditMelee names a blow whose edge trails its head (`back-first`).
 */
export function markAxe(fig, length = fig.props?.tip?.position.y ?? 1) {
  const w = fig.props.weapon;
  w.userData.axe = true; w.userData.length = length;
  w.userData.edgeLine = [[0, .64 * length, .17 * length], [0, .72 * length, .2 * length], [0, .78 * length, .15 * length]];
  w.userData.edge = [0, 0, 1]; w.userData.edgeDir = [0, 0, 1];
  if (!fig.props.tip) { fig.props.tip = new T.Object3D(); w.add(fig.props.tip); }
  fig.props.tip.position.set(0, .8 * length, 0);
  fig.props.head = fig.props.head ?? new T.Object3D(); w.add(fig.props.head); fig.props.head.position.set(0, .72 * length, .2 * length);
  return fig;
}
export const isAxe = fig => !!fig.props?.weapon?.userData?.axe;
/**
 * An axe fighter's kit: axeKit(fig, { hand = 'R', shield = false }) -> cineSwordFight's kit (its guards, its takes, its
 * bash) with the hand turned so the edge faces forward and down in every guard, and two blows of its own:
 *   chop   down onto a shoulder, the top of a chest, the face of a board held up: cocked back over the weapon shoulder
 *          on a folded arm, the edge leading; then the arm straight, forward and a little down, the haft 40-45 degrees
 *          up from the arm's line and the head beyond the fist: the edge comes down on what it strikes (PI 39.80-39.97:
 *          down in 3 frames, the head on the board, pressed 10)
 *   hew    a level cut from the weapon side into a flank: the trunk turned away with the fist behind the shoulder, then
 *          the arm long to the weapon side of the other man and the head travelling across into him
 * A sword's cut ends with the blade on the forearm's line, toward the other man: an axe swung that way arrives haft
 * first (SWORD_FIGHT.md, Known limits 2). Into a body both go on through, as a cut does (4 frames, then held); on a
 * board they stop and press (createPair takes the follow-through off).
 */
export function axeKit(fig, { hand = 'R', shield = false, tall = .62 } = {}) {
  const FLAT = [-1, 0, 0]; // (the broad face of the head looks to the fighter's left: with the haft forward and up the edge is then forward and down)
  const kit = S.swordKit(fig, { hand: 'R', shield, tall, flat: FLAT }), P = kit.P, R = (pose, o) => S.armed(fig, pose, { flat: FLAT, ...o });
  const READY = add(P.ready, { lean: .06 });
  const set = wind => ({ ...wind, footL: P.lunge.footL });
  const chopWind = R(add(READY, { twist: -.32, lean: -.08, hips: [0, -.02, .02], headYaw: .2 }), { toward: [.5, .72, -.25], extend: .6, blade: [.1, .55, -.85] });
  const chopHit = R(add(P.lunge, { hips: [0, -.1, -.08], twist: .3, lean: .02, headYaw: -.2 }), { toward: [0, -.2, 1], extend: 1, blade: [0, .5, .87] });
  const hewWind = S.armed(fig, add(READY, { twist: -.72, lean: -.06, hips: [.02, -.04, .03], headYaw: .5 }), { toward: [.75, .12, -.5], extend: .62, blade: [.6, .35, -.7], flat: [0, 1, 0] });
  const hewHit = S.armed(fig, add(P.lunge, { hips: [0, -.1, -.1], twist: .38, lean: -.02, headYaw: -.22 }), { toward: [.3, -.2, 1], extend: 1, blade: [.5, .05, .87], flat: [0, 1, 0] });
  const chopThrough = R(add(P.lunge, { hips: [0, -.12, -.1], twist: .55, lean: .14, headYaw: -.3 }), { toward: [-.3, -.8, .6], extend: .97, blade: [-.15, -.2, .97] });
  const hewThrough = S.armed(fig, add(P.lunge, { hips: [0, -.08, -.04], twist: .8, lean: .1, headYaw: -.5 }), { toward: [-.7, -.3, .6], extend: .98, blade: [-.8, -.1, .55], flat: [0, 1, 0] });
  const AXE = { wind: 5, top: 2, strike: 3, through: 4, hold: 10, settle: 8 }; // PI 39.47-40.17: up 4, at the top 5, down 3, pressed 10
  const own = { chop: { kind: 'axe', wind: set(chopWind), hit: chopHit, through: chopThrough, frames: AXE }, hew: { kind: 'axe', wind: set(hewWind), hit: hewHit, through: hewThrough, frames: { ...AXE, top: 1 } }, bash: kit.blows.bash };
  /** A chop that ends somewhere else (onto a board held high): kit.aimed('chop', [right, up, forward], [haft right, up, forward]). */
  const aimed = (name, toward, haft = null) => { const b = own[name]; return { ...b, hit: S.armed(fig, b.hit, { toward, extend: 1, blade: haft ?? (name === 'chop' ? [0, .5, .87] : [.5, .05, .87]), flat: name === 'chop' ? FLAT : [0, 1, 0] }) }; };
  const M = A.mirrorPose, flip = b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v && typeof v === 'object' && !Array.isArray(v) && k !== 'frames' ? M(v) : v]));
  const out = { ...kit, hand, axe: true, blows: own };
  out.aimed = (name, toward, haft) => (hand === 'L' ? flip(aimed(name, toward, haft)) : aimed(name, toward, haft));
  if (hand === 'L') {
    for (const k of ['guard', 'high', 'low', 'upright', 'drawn']) out[k] = M(kit[k]);
    out.blows = Object.fromEntries(Object.entries(own).map(([k, b]) => [k, flip(b)]));
    out.takes = Object.fromEntries(Object.entries(kit.takes).map(([k, p]) => [k, M(p)]));
    out.P = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, M(p)]));
  }
  return out;
}

// ------------------------------------------------------------------ what meets what
const boxDepth = (b, p, tmp) => { const q = b.part.worldToLocal(p.clone()), k = b.part.getWorldScale(tmp).x, dx = Math.abs(q.x) - b.half[0], dy = Math.abs(q.y - b.cy) - b.half[1], dz = Math.abs(q.z) - b.half[2]; return (dx <= 0 && dy <= 0 && dz <= 0 ? -Math.max(dx, dy, dz) : -Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0))) * k; };
/**
 * How an axe's edge meets what it strikes, as the two figures are posed now: headContact(attacker, target, { on:
 * 'body' | 'board', parts, board }) -> { depth, part, point, haft, edge, over } (depth as cineSwordFight.contact's: over 0
 * inside by that much, under 0 short by that much; a board: past its outer face, inside its outline). haft and edge:
 * the way the haft points and the way the edge faces, in the world.
 */
export function headContact(attacker, target, { on = 'body', parts = null, board = null } = {}) {
  const w = attacker.props.weapon, tmp = V(), pts = [];
  const E = w.userData.edgeLine ?? [[0, attacker.props.tip.position.y, 0]];
  for (let i = 0; i < E.length - 1; i++) for (let k = 0; k <= 4; k++) pts.push(w.localToWorld(V(...E[i]).lerp(V(...E[i + 1]), k / 4)));
  if (E.length === 1) pts.push(w.localToWorld(V(...E[0])));
  const q = w.getWorldQuaternion(new T.Quaternion()), haft = V(0, 1, 0).applyQuaternion(q), edge = V(...(w.userData.edgeDir ?? [0, 0, 1])).applyQuaternion(q);
  let best = { depth: -Infinity, part: '', point: null, over: false };
  if (on === 'board') {
    const sh = target.props.shield, B = S.boardOf(sh, board), k = sh.getWorldScale(tmp).x;
    for (const p of pts) {
      const l = sh.worldToLocal(p.clone()), over = Math.abs(l.x) <= B.half[0] && Math.abs(l.z) <= B.half[1], past = (l.y - B.face) * k;
      const d = over ? past : -sh.localToWorld(V(clamp(l.x, -B.half[0], B.half[0]), B.face, clamp(l.z, -B.half[1], B.half[1]))).distanceTo(p);
      if (d > best.depth) best = { depth: d, part: 'board', point: p, over };
    }
  } else {
    const boxes = S.bodyBoxes(target).filter(b => !parts || parts.includes(b.name));
    for (const p of pts) for (const b of boxes) { const d = boxDepth(b, p, tmp); if (d > best.depth) best = { depth: d, part: b.name, point: p, over: d >= 0 }; }
  }
  return { ...best, haft, edge };
}
/**
 * Blade against blade (a parry, a bind): bladeGap(a, b) -> { gap (m between the two blades' lines, from 22% of each to
 * its point), point (the middle of the nearest places), ua, ub (where on each blade, 0 the hand, 1 the point) }.
 */
export function bladeGap(a, b, { from = .22 } = {}) {
  const seg = f => { const w = f.props.weapon, len = f.props.tip.position.y; return [w.localToWorld(V(0, len * from, 0)), w.localToWorld(V(0, len, 0))]; };
  const [p1, q1] = seg(a), [p2, q2] = seg(b), d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2);
  const aa = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), c = d1.dot(r), bb = d1.dot(d2), den = aa * e - bb * bb;
  let s = den > 1e-9 ? clamp((bb * f - c * e) / den) : 0, t = clamp((bb * s + f) / e);
  s = clamp((bb * t - c) / aa);
  const c1 = p1.clone().addScaledVector(d1, s), c2 = p2.clone().addScaledVector(d2, t);
  return { gap: c1.distanceTo(c2), point: c1.clone().add(c2).multiplyScalar(.5), ua: from + (1 - from) * s, ub: from + (1 - from) * t };
}
/** How deep a point is in a figure's body (its chest, hips and head) or past the face of the board on its arm (m; under 0: outside, by that much). */
export function pointDepth(target, p, on = 'body') {
  const tmp = V();
  if (on === 'board') { const sh = target.props.shield, B = S.boardOf(sh), l = sh.worldToLocal(p.clone()), k = sh.getWorldScale(tmp).x; return Math.abs(l.x) <= B.half[0] && Math.abs(l.z) <= B.half[1] ? (l.y - B.face) * k : -sh.localToWorld(V(clamp(l.x, -B.half[0], B.half[0]), B.face, clamp(l.z, -B.half[1], B.half[1]))).distanceTo(p); }
  return Math.max(...S.bodyBoxes(target).map(b => boxDepth(b, p, tmp)));
}
/** A fist against a body (a shove with an empty hand): handContact(a, b, side) -> { depth, part, point }: the fist as a ball of 10 cm. */
export function handContact(attacker, target, side = 'R') {
  const p = attacker['hand' + side].getWorldPosition(V()), tmp = V(); let best = { depth: -Infinity, part: '', point: p };
  for (const b of S.bodyBoxes(target)) { const d = boxDepth(b, p, tmp) + .1; if (d > best.depth) best = { depth: d, part: b.name, point: p, over: d >= 0 }; }
  return best;
}
/** One measure for any tool: meet(attacker, target, { tool: 'blade' | 'board' | 'head' | 'hand', on, parts, side }). */
export function meet(attacker, target, { tool = 'blade', on = 'body', parts = null, side = null } = {}) {
  if (tool === 'head') return headContact(attacker, target, { on, parts });
  if (tool === 'hand') return handContact(attacker, target, side ?? (handOf(attacker) === 'L' ? 'R' : 'L'));
  if (tool === 'blades') { const g = bladeGap(attacker, target); return { depth: -g.gap, part: 'blade', point: g.point, over: g.gap < .03 }; }
  return S.contact(attacker, target, { with: tool, on, parts, hands: !parts });
}

// ------------------------------------------------------------------ a pair stood for a blow, cheaply
/**
 * Where two fighters stand for a blow to meet what it hits (cineSwordFight.standFor's answer at about a fortieth of
 * its cost: the sword-fight test solved six blows three times in 12 s at page load):
 * stand(attacker, blowPose, target, takingPose, { tool, on, bite, stay, mark, line, ground, place, at, parts, reach }) ->
 * { attacker: { x, z, yaw }, target: { x, z, yaw }, apart, turn, depth, part, point, lands, poses (how many times the
 * pair was posed) }.
 * It aims by one measure instead of a search: the attacker is turned until what he strikes with (a blade 85% of the
 * way to its point, an axe's edge, his own board) is on the line through what it is for (the other man's chest, the
 * board on his arm), found by two poses and a secant; then the one who is stood is brought in from `reach` beyond the
 * first touch, in steps of 5 cm, and the last step is halved to a millimetre.
 *   tool   'blade' (default), 'head' (an axe: markAxe), 'board' (a bash), 'hand' (a shove)
 *   place  (fig, pose, mark, at) => void: how the film poses a figure (so what is measured is what is drawn)
 * lands: false when it never bites (aim the blow, or change the other man's pose: not the marks).
 */
export function stand(attacker, poseA, target, poseB, { tool = 'blade', on = 'body', bite = null, stay = 'target', mark = { x: 0, z: 0 }, line = [1, 0], ground = 0, place, at = 0, parts = null, range = [.3, 4], aim = true, turn = 0 } = {}) {
  const want = bite ?? (on === 'board' ? .015 : tool === 'board' || tool === 'hand' ? 0 : .05);
  const n = Math.hypot(line[0], line[1]) || 1, lx = line[0] / n, lz = line[1] / n, px = -lz, pz = lx;
  const P = parts ?? (on === 'body' && (tool === 'blade' || tool === 'head') ? BODY_PARTS : null), opts = { tool, on, parts: P };
  const bare = p => { const { x, z, yaw, y, ...rest } = p; return rest; }, pa = bare(poseA.hit ?? poseA), pb = bare(poseB);
  let poses = 0;
  const put = (D, th) => {
    const s = stay === 'target' ? -1 : 1, moved = { x: mark.x + s * lx * D, z: mark.z + s * lz * D }, fixed = { x: mark.x, z: mark.z };
    const a = stay === 'target' ? moved : fixed, b = stay === 'target' ? fixed : moved;
    a.yaw = S.facing(b.x - a.x, b.z - a.z) + th; b.yaw = S.facing(a.x - b.x, a.z - b.z); a.y = b.y = ground;
    place(attacker, pa, a, at); place(target, pb, b, at); attacker.updateMatrixWorld(true); target.updateMatrixWorld(true); poses++;
    return { a, b };
  };
  const across = p => p.x * px + p.z * pz, along = p => p.x * lx + p.z * lz;
  const toolPoint = () => toolRef(attacker, tool), aimPoint = () => aimRef(target, on);
  // aim: at a distance well apart, how far to one side of what it is for does the tool pass, as the attacker turns?
  let th = turn, reach = 1.5, ahead = 0;
  if (aim) {
    const D0 = 3, miss = t => { const m = put(D0, t), tp = toolPoint(), ap = aimPoint(); reach = Math.abs(along(tp) - along(m.a)); return { off: across(tp) - across(ap), r: reach }; };
    const m0 = miss(turn), m1 = miss(turn + .08), slope = (m1.off - m0.off) / .08;
    if (Math.abs(slope) > 1e-4) th = clamp(turn - m0.off / slope, turn - .5, turn + .5);
  }
  { const m = put(3, th); reach = Math.abs(along(toolPoint()) - along(m.a)); ahead = Math.abs(along(aimPoint()) - along(m.b)); } // (how far he reaches, and how far in front of the other man what it is for stands: a board is 0.9 m ahead of its bearer)
  const g = D => { put(D, th); return meet(attacker, target, opts).depth; };
  const far = Math.min(range[1], reach + ahead + .6), near = Math.max(range[0], reach - ahead - 1.1);
  let hi = far, lo = null;
  for (let d = far; d >= near - 1e-9; d -= .05) { if (g(d) >= want) { lo = d; break; } hi = d; }
  if (lo !== null) { for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (g(m) >= want) lo = m; else hi = m; } if (g(lo) - want >= .02) lo = null; }
  if (lo !== null && aim && g(lo) - want > .012) { // (in from the side: the distance does not set the depth, the turn does)
    const d0 = g(lo), sgn = [-1, 1].map(k => { th += k * .04; const d = g(lo); th -= k * .04; return d; }), dirn = sgn[0] < sgn[1] ? -1 : 1;
    if (Math.min(...sgn) < d0) { let a0 = 0, a1 = .3; const base = th; for (let i = 0; i < 9; i++) { const mid = (a0 + a1) / 2; th = base + dirn * mid; if (g(lo) >= want) a0 = mid; else a1 = mid; } th = base + dirn * a0; }
  }
  const D = lo ?? near, m = put(D, th), c = meet(attacker, target, opts);
  const tp = toolPoint(), ap = aimPoint();
  if (globalThis.__meleeDebug) console.log('   stand', tool, on, 'D', D.toFixed(3), 'depth', c.depth.toFixed(3), c.part, 'tip', attacker.props.tip.getWorldPosition(V()).toArray().map(x => +x.toFixed(2)), 'head', target.head.getWorldPosition(V()).toArray().map(x => +x.toFixed(2)), 'chest', target.chest.getWorldPosition(V()).toArray().map(x => +x.toFixed(2)), 'apos', attacker.position.toArray().map(x => +x.toFixed(2)), 'bpos', target.position.toArray().map(x => +x.toFixed(2)), 'at', at.toFixed(3));
  return { attacker: m.a, target: m.b, apart: D, turn: th, depth: c.depth, part: c.part, point: c.point ? c.point.toArray() : null, lands: lo !== null, poses, rel: [tp.x - ap.x, tp.z - ap.z] };
}
/** What a man strikes with, as a point (a blade 85% of the way to its point, the middle of an axe's edge, the middle of his board's face, his free fist), and what it is for (the other man's chest, the middle of the board on his arm): stand() lays the one against the other. */
export function toolRef(attacker, tool = 'blade') { const w = attacker.props.weapon; if (tool === 'head') return w.localToWorld(V(...w.userData.edgeLine[1])); if (tool === 'board') return attacker.props.shield.localToWorld(V(0, S.boardOf(attacker.props.shield).face, 0)); if (tool === 'hand') return attacker['hand' + (handOf(attacker) === 'L' ? 'R' : 'L')].getWorldPosition(V()); return w.localToWorld(V(0, attacker.props.tip.position.y * .85, 0)); }
export function aimRef(target, on = 'body') { return on === 'board' ? target.props.shield.localToWorld(V(0, S.boardOf(target.props.shield).face, 0)) : target.chest.getWorldPosition(V()); }

// ------------------------------------------------------------------ one fighter's keys
/**
 * One fighter's keys through a fight (the scaffolding the sword-fight test kept in its own file): fighterKeys(fig, t0,
 * to, { seed, leads }) -> { key(f, pose, ease, name), blow(blow, f, o), pose(t), perf(mark) }. A phrase with the blade
 * kept to its plane between every two keys (cineSwordFight.keepBlade), a breath over it, on feet that step (footwork).
 */
export function fighterKeys(fig, t0, to, { seed = 1, leads = null, breath = .8 } = {}) {
  const keys = []; let played = null;
  const body = () => {
    if (played) return played;
    const ph = S.phrase(fig, keys, { t0, life: S.breath(seed, breath), ...(leads ? { leads } : {}) });
    const K = [...keys].sort((a, b) => a.f - b.f), all = [];
    for (let i = 1; i < K.length; i++) if (K[i].f > K[i - 1].f && K[i].pose !== K[i - 1].pose) all.push({ from: t0 + K[i - 1].f * F, to: t0 + K[i].f * F, ease: K[i].ease ?? 'smooth' });
    return (played = S.keepBlade(fig, ph, all));
  };
  const api = {
    keys,
    key(f, p, e, name) { keys.push({ f, pose: p, ease: e, name }); played = null; return api; },
    blow(b, f, o) { keys.push(...S.blowKeys(b, f, o)); played = null; return api; },
    /** A key's pose was changed in place: the body is built again when it is next asked for. */
    touch() { played = null; return api; },
    pose: t => body()(t),
    perf(mark, o = {}) { return S.footwork(fig, body(), mark, { from: t0, to, ...o }); },
  };
  return api;
}

// ------------------------------------------------------------------ takes that end in a named state
/**
 * How a struck man takes a blow, and what he is afterwards. For each take: the state he is in from the contact, how
 * many frames until he can strike again (free) and be struck again (open), how far the blow drives him (push, m).
 *   void      he hollows away from a thrust: nothing touches him                         standing
 *   brace     taken on the board: pushed back, bent under it                             standing
 *   parry     caught on his blade (a bind)                                               standing
 *   stagger   a cut, a chop or a bash that lands: turned or snapped upright, driven back on his feet   staggered
 *   fold      a thrust in him: folded over the point, on it through the hold             staggered
 *   disarm    a blow that takes the weapon out of his hand: it lies where it falls       disarmed
 *   down      thrown on a low arc; he lands, slides and stays down                       down (for the rest of the film)
 * The references: the struck man is down or gone 9-12 frames after the blow, and nobody who falls gets up (FR
 * 9:30-11:00: 10 of 10); a man driven back keeps his feet for 0.3 m under a press and about a metre from a cut or a bash.
 */
export const TAKES = {
  void: { state: 'standing', free: 16, open: 8, push: .3 },
  brace: { state: 'standing', free: 18, open: 12, push: .35 },
  parry: { state: 'standing', free: 12, open: 10, push: 0 },
  stagger: { state: 'staggered', free: 28, open: 10, push: .9 },
  fold: { state: 'staggered', free: 44, open: 14, push: .45 },
  disarm: { state: 'disarmed', free: 26, open: 10, push: .6 },
  down: { state: 'down', free: Infinity, open: Infinity, push: 2.2 },
};
const TOOL_OF = { thrust: 'blade', cut: 'blade', rise: 'blade', overhead: 'blade', bash: 'board', chop: 'head', hew: 'head', shove: 'hand' };

// ------------------------------------------------------------------ a pair as an object
/**
 * Two fighters and what they do to each other, as data:
 * createPair(a, b, { name, kits: [ka, kb], t0, to, start: { a: { x, z }, b: { x, z } }, ground, play, script, seed,
 *   guard = 2.3 (m apart between exchanges), drift (degrees the two walk round each other in a second between two
 *   exchanges: 0 by default; 12-16 keeps a fight from standing on one spot), table (pair.table() of an earlier run: the stands are then not searched
 *   for, only checked), enter: { a, b } (the poses another pair leaves them in), lastGuard = false }) -> pair
 *   play(fig, pose, t, extra)  how the film poses a figure from a cineActing pose with its own place (resolve, then
 *                              the director): the pair is stood by it, so what is measured is what is drawn
 *   script   the exchanges, in order, each on a frame counted from t0 (30 fps):
 *     { f, by: 'a' | 'b', blow: 'thrust' | 'cut' | 'rise' | 'overhead' | 'bash' | 'chop' | 'hew' | 'shove', aim: [right, up,
 *       forward] (kit.aimed), on: 'body' | 'board' | 'blade' (a parry), take: one of TAKES, hold, stop (s of hit-stop,
 *       on this pair's clock only), weight, push (m), throw: { dir: [x, z] | turn (radians off the blow's line), dist,
 *       apex, slide, air }, bite, name, frames: { wind, top,
 *       strike, settle } }
 *     { f, circle: degrees, over: frames }   the two walk round their middle on their feet, ending on frame f
 *     { f, shift: [dx, dz], over }            the fight drifts across the ground
 * What comes back:
 *   pair.pose(t)        { a: pose, b: pose } on the pair's own clock (a hit-stop here freezes nobody else)
 *   pair.draw(t)        poses both figures with `play`
 *   pair.where(t)       { a: { x, z, yaw }, b: { ... }, mid: [x, z], line: [dx, dz] }
 *   pair.contacts       [{ t, f, by, to, blow, kind, tool, on, take, state, hold, stop, weight, point, dir, depth, lands, name }]
 *   pair.next(t)        the first contact at or after t (null: none left)
 *   pair.state(who, t)  'standing' | 'winding' | 'striking' | 'holding' | 'staggered' | 'disarmed' | 'down'
 *   pair.free(who, t)   can he strike or be handed to another fight at t? (not down, not staggered, not inside a blow)
 *   pair.blows, .impacts, .events   for cineSwordFight.auditBlows, the camera's kicks and the sound, dust and scars
 *   pair.clock(t)       film time -> this pair's time; pair.stands: what each exchange's stand found; pair.problems
 * Nobody types a mark: every exchange is stood by stand(), and the bodies as they are played on their feet are then
 * brought onto the contact by a few centimetres of the hips (a planted foot holds a hip 2-5 cm from where its stance
 * has it: the sword-fight test rebuilt the whole fight three times for that).
 */
export function createPair(a, b, { name = 'pair', kits, t0 = 0, to, start, ground = 0, play: play0, script = [], seed = 1, guard = 2.3, leads = null, idle = true, enter = null, rests = null, lastGuard = false, table = null, breath = .8, drift = 0 } = {}) {
  // (lastGuard: false: every pose is drawn with keepIn, so a held thing is where the kit's wrist has it. ironFigure's last guard turns a prop 17 degrees or more out of its holder's
  //  body when it grazes it, on that frame only: a blade that pops for one frame, and a pair stood for a blade that is somewhere else when the blow is played)
  //  (and keepIn leaves a prop where an earlier frame's guard turned it: it is put back on its own rest rotation first)
  const unturn = fig => { for (const h of [fig.handL, fig.handR]) for (const pr of h?.children ?? []) if (pr.userData?.restQ && !pr.userData.carried) pr.quaternion.copy(pr.userData.restQ); };
  const play = lastGuard ? play0 : (fig, p, t, extra) => { unturn(fig); return play0(fig, p, t, { ...(extra ?? {}), keepIn: true }); };
  const figs = { a, b }, K = { a: kits[0], b: kits[1] }, other = k => (k === 'a' ? 'b' : 'a'), fr = n => t0 + n * F;
  const NF = Math.round((to - t0) / F), problems = [], stands = {};
  const place = (fig, p, mark, t = t0) => play(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw, y: mark.y ?? ground }, t);
  const live = (kit, sd, base) => (idle ? A.idle(sd, { base, kinds: ['shiftFoot', 'adjust'], energy: .6, alive: 1.5, rate: .55, period: 1.1, arms: .3, carry: kit.hand }) : base);
  const G = { a: live(K.a, seed * 2 + 5, K.a.low), b: live(K.b, seed * 2 + 9, K.b.low) };
  const braced = k => (K[k].takes.braced ? A.idle(seed + 11, { base: K[k].takes.braced, kinds: ['shiftFoot'], energy: .5, alive: 1.4, arms: .3, carry: { [K[k].hand === 'L' ? 'R' : 'L']: 'board', [K[k].hand]: 'rest' } }) : G[k]);
  const shielded = k => !!figs[k].props?.shield;
  const sc = { a: fighterKeys(a, t0, to, { seed: seed + 1, leads, breath }), b: fighterKeys(b, t0, to, { seed: seed + 2, leads, breath }) };
  const rest = { a: rests?.a ?? (shielded('a') && K.a.takes.braced !== K.a.guard ? braced('a') : G.a), b: rests?.b ?? (shielded('b') && K.b.takes.braced !== K.b.guard ? braced('b') : G.b) };
  // (enter: { a, b, frames = 8 | { a, b } }: the poses another pair, or a run, leaves them in, so a fighter handed on does not jump)
  for (const k of ['a', 'b']) { if (enter?.[k]) sc[k].key(0, enter[k]).key((typeof enter.frames === 'object' ? enter.frames[k] : enter.frames) ?? 8, rest[k], 'smooth'); else sc[k].key(0, rest[k]); }
  const mk = { a: [{ f: 0, ...start.a }], b: [{ f: 0, ...start.b }] }, cur = { a: { ...start.a }, b: { ...start.b } }, lastF = { a: 0, b: 0 };
  const contacts = [], fixes = [], falls = {}, drops = [], gone = { a: Infinity, b: Infinity };
  const EX = [...script].sort((p, q) => p.f - q.f);
  // ---- the bodies first (no pose depends on a mark), exchange by exchange
  EX.forEach((e, i) => {
    if (e.circle !== undefined || e.shift || e.home) return;
    const by = e.by, to_ = other(by), KA = K[by], KD = K[to_], take = e.take ?? 'stagger', TK = TAKES[take];
    // (a blow onto a board ends where the board is: an axe comes down on a board turned up to it like a roof, a sword's great blow on a board held high)
    const aim = e.aim ?? (e.on === 'board' && e.blow === 'chop' ? [0, .5, 1] : e.on === 'board' && e.blow === 'overhead' ? [-.427, .2, .9] : null), haft = e.haft ?? (e.on === 'board' && e.blow === 'chop' ? [0, .5, .87] : null);
    let blow = e.blow === 'shove' ? shoveOf(figs[by], KA) : aim ? KA.aimed(e.blow, aim, haft ?? undefined) : KA.blows[e.blow];
    if (!blow) { problems.push(`${name}: ${by} has no blow "${e.blow}"`); return; }
    if ((e.on === 'board' || take === 'parry') && blow.through) blow = { ...blow, through: null };
    const n = { ...blow.frames, ...(e.frames ?? {}) }, hold = e.hold ?? n.hold, f = e.f, f0 = f - n.strike - n.top - n.wind;
    const nextSame = EX.slice(i + 1).find(x => x.by !== undefined), flurry = nextSame && nextSame.by === by && nextSame.f - (f + hold) < 16;
    const prevSame = EX.slice(0, i).reverse().find(x => x.by !== undefined), chained = prevSame && prevSame.by === by && f - (prevSame.f + (prevSame.hold ?? 8)) < 16;
    const nextBlow = flurry ? (nextSame.aim ? KA.aimed(nextSame.blow, nextSame.aim, nextSame.haft) : KA.blows[nextSame.blow]) : null;
    if (f0 <= lastF[by] && !chained) problems.push(`${name}: the ${e.blow} on frame ${f} begins (frame ${f0}) before ${by}'s keys end (frame ${lastF[by]})`);
    const from = chained ? blow.wind : rest[by];
    // (a man with a board carries his sword hand low and back behind it: a blow from there has nothing to draw back from. He presents the point first, 7 frames, then winds up)
    if (!chained && shielded(by) && e.blow !== 'bash' && e.blow !== 'shove' && f0 - 9 > lastF[by]) { const hk = KA.hand === 'L' ? 'L' : 'R', low = KA.low, pres = t => ({ ...(typeof rest[by] === 'function' ? rest[by](t) : rest[by]), ['arm' + hk]: low['arm' + hk], ['elbow' + hk]: low['elbow' + hk], ['wrist' + hk]: low['wrist' + hk] }); sc[by].key(f0 - 9, rest[by]).key(f0 - 2, pres, 'smooth', 'presents'); }
    sc[by].blow(blow, f, { from, then: nextBlow ? nextBlow.wind : rest[by], hold, press: e.press, frames: { ...(e.frames ?? {}), ...(chained ? { wind: 1, top: 1 } : {}), ...(flurry ? { settle: 4 } : {}) } });
    lastF[by] = f + hold + (flurry ? 4 : n.settle);
    // the man it is for: nothing of his moves before the blow reaches him (his last still key is on the contact frame plus one)
    const T_ = KD.takes, d = sc[to_], pre = rest[to_], heavyTake = e.blow === 'bash' || e.blow === 'shove' ? T_.bash : e.blow === 'thrust' ? T_.thrust : T_.cut;
    if (take === 'void') { d.key(f - 6, pre).key(f, T_.voided, 'out', 'voided').key(f + 4, add(T_.voided, { lean: -.04, headPitch: -.2, hips: [0, -.01, .02] }), 'smooth').key(f + 8, add(T_.voided, { lean: -.02, headPitch: -.05 }), 'smooth').key(f + 20, pre, 'smooth'); lastF[to_] = f + 20; }
    else if (take === 'brace') {
      const roofed = e.blow === 'chop', up = blow.kind === 'press' || roofed, bs = KD.hand === 'L' ? 'R' : 'L';
      const roof = p => (roofed ? S.aimBoard(figs[to_], p, { side: bs, normal: e.roof ?? [0, .7, .7], up: [0, .7, -.7] }) : p);
      const base = up ? roof(T_.high) : T_.braced, low = roofed ? roof(add(T_.high, { headPitch: -.3, spine: .03, ['arm' + KD.hand]: [.4, KD.hand === 'L' ? -.3 : .3] })) : up ? add(T_.high, { hips: [0, -.03, .08], lean: .13, spine: .07, headPitch: -.3 }) : A.blendPose(T_.braced, T_.crushed, .5); // (under an axe the roof stays where the edge is and he gives at the knees a little)
      d.key(f - 6, pre).key(f - 2, base, 'smooth', 'board up').key(f, roofed ? base : add(base, { lean: -.05 }), 'even').key(f + 2, low, 'out', 'felt').key(f + hold, add(low, { lean: .04 }), 'out').key(f + hold + 12, pre, 'smooth'); lastF[to_] = f + hold + 12;
    } else if (take === 'parry') { /* both blades on one point: keyed once the marks are known (below) */ lastF[to_] = f + hold + 10; }
    else if (take === 'stagger' || take === 'disarm') { d.key(f + 1, pre).key(f + 3, heavyTake, 'out', 'struck').key(f + 9, add(heavyTake, { lean: .1, hips: [0, 0, .06] }), 'out').key(f + 16, add(KD.low, { lean: .16, hips: [0, -.02, .08], headPitch: -.2 }), 'smooth').key(f + TK.free, pre, 'smooth'); lastF[to_] = f + TK.free; }
    else if (take === 'fold') { d.key(f + 1, pre).key(f + 3, T_.thrust, 'out', 'run through').key(f + 6, add(T_.thrust, { lean: .03, headPitch: -.3, spine: .04 }), 'smooth').key(f + hold, add(T_.thrust, { lean: .06, headPitch: -.55, spine: .06 }), 'smooth').key(f + hold + 4, add(T_.folded, { lean: -.14 }), 'in', 'off the point').key(f + hold + 14, T_.folded, 'out', 'folded').key(f + hold + 28, add(T_.folded, { lean: .05 }), 'out').key(f + hold + TK.free, pre, 'smooth'); lastF[to_] = f + hold + TK.free; }
    else if (take === 'down') { d.key(f + 1, pre); lastF[to_] = Infinity; gone[to_] = Math.min(gone[to_], f); }
    const tool = e.tool ?? TOOL_OF[e.blow] ?? 'blade', kind = blow.kind === 'axe' ? 'axe' : e.on === 'board' ? 'press' : e.blow === 'shove' ? 'bash' : blow.kind;
    contacts.push({ e, i, t: fr(f), f, by, to: to_, blow: e.blow, kind, tool, on: take === 'parry' ? 'blade' : e.on ?? 'body', take, state: TK.state, hold, stop: e.stop ?? 0, weight: e.weight ?? (take === 'down' ? 3 : 2), frames: n, f0, name: e.name ?? `${name}: ${figs[by].name}'s ${e.blow}`, lands: true });
  });
  // ---- the marks, in the order the fight happens: each exchange is stood, never typed
  const lineOf = () => { const dx = cur.b.x - cur.a.x, dz = cur.b.z - cur.a.z, n = Math.hypot(dx, dz) || 1; return [dx / n, dz / n]; };
  const pushKey = (k, key) => { const L = mk[k]; if (key.f <= L.at(-1).f) key.f = L.at(-1).f + 1; L.push(key); };
  let mark = null, perf0 = null;
  /** The marks of both, laid from the start (over: for a contact, the distance its pair stands apart, found again by the bodies as they are played). */
  function lay(over = null) {
  mk.a = [{ f: 0, ...start.a }]; mk.b = [{ f: 0, ...start.b }]; cur.a = { ...start.a }; cur.b = { ...start.b };
  let ci = 0;
  for (const e of EX) {
    if (e.circle !== undefined) { // the two walk round their middle
      const over = e.over ?? 30, m = [(cur.a.x + cur.b.x) / 2, (cur.a.z + cur.b.z) / 2], steps = 3;
      for (const k of ['a', 'b']) { const r0 = [cur[k].x - m[0], cur[k].z - m[1]]; pushKey(k, { f: e.f - over, ...cur[k] });
        for (let s = 1; s <= steps; s++) { const th = e.circle * PI / 180 * s / steps, c = Math.cos(th), sn = Math.sin(th); pushKey(k, { f: e.f - over + Math.round(over * s / steps), x: m[0] + r0[0] * c - r0[1] * sn, z: m[1] + r0[0] * sn + r0[1] * c, ease: 'even' }); }
        const th = e.circle * PI / 180, c = Math.cos(th), sn = Math.sin(th); cur[k] = { x: m[0] + r0[0] * c - r0[1] * sn, z: m[1] + r0[0] * sn + r0[1] * c }; }
      continue;
    }
    if (e.home) { const over = e.over ?? 24; for (const k of ['a', 'b']) { pushKey(k, { f: e.f - over, ...cur[k] }); cur[k] = { ...start[k] }; pushKey(k, { f: e.f, ...cur[k], ease: 'smooth' }); } continue; }
    if (e.shift) { const over = e.over ?? 24; for (const k of ['a', 'b']) { pushKey(k, { f: e.f - over, ...cur[k] }); cur[k] = { x: cur[k].x + e.shift[0], z: cur[k].z + e.shift[1] }; pushKey(k, { f: e.f, ...cur[k], ease: 'smooth' }); } continue; }
    const c = contacts[ci++]; if (!c || c.e !== e) { ci--; continue; }
    const { by, to: to_, f, hold, take } = c, TK = TAKES[take], att = figs[by], def = figs[to_];
    // (drift: between two exchanges with room for it the two walk round each other on their feet, a few degrees, one way and then the other: nobody waits on one spot)
    if (drift) { const prevEnd = Math.max(mk.a.at(-1).f, mk.b.at(-1).f), end = f - 17, from = Math.max(prevEnd + 2, end - 30);
      if (end - from >= 12) { const th = ((ci + seed) % 2 ? 1 : -1) * drift * (end - from) / 30 * PI / 180, m = [(cur.a.x + cur.b.x) / 2, (cur.a.z + cur.b.z) / 2], cs = Math.cos(th / 2), sn = Math.sin(th / 2), CS = Math.cos(th), SN = Math.sin(th);
        for (const k of ['a', 'b']) { const r0 = [cur[k].x - m[0], cur[k].z - m[1]]; pushKey(k, { f: from, ...cur[k] }); pushKey(k, { f: Math.round((from + end) / 2), x: m[0] + r0[0] * cs - r0[1] * sn, z: m[1] + r0[0] * sn + r0[1] * cs, ease: 'even' }); cur[k] = { x: m[0] + r0[0] * CS - r0[1] * SN, z: m[1] + r0[0] * SN + r0[1] * CS }; pushKey(k, { f: end, ...cur[k], ease: 'even' }); } } }
    const sgn = by === 'a' ? 1 : -1, L0 = lineOf(), line = [L0[0] * sgn, L0[1] * sgn]; // from the attacker to the man he strikes
    const push = e.push ?? TK.push;
    if (take === 'void') { pushKey(to_, { f: f - 6, ...cur[to_] }); cur[to_] = { x: cur[to_].x + line[0] * push, z: cur[to_].z + line[1] * push }; pushKey(to_, { f, ...cur[to_], ease: 'out' }); }
    else pushKey(to_, { f: Math.max(mk[to_].at(-1).f + 1, f - 1), ...cur[to_] });
    let st;
    if (take === 'parry' && c.stand) st = c.stand; // (a bind is solved once, for the marks it was given)
    else if (take === 'parry') { // two blades on one point, half way between them, to the attacker's sword side
      const D = e.apart ?? 2.1, A1 = { x: cur[to_].x - line[0] * D, z: cur[to_].z - line[1] * D }, side = (K[by].hand === 'L' ? -1 : 1) * .28, mid = [(A1.x + cur[to_].x) / 2 - line[1] * side * sgn, (A1.z + cur[to_].z) / 2 + line[0] * side * sgn];
      const mA = { ...A1, yaw: S.facing(line[0], line[1]), y: ground }, mB = { ...cur[to_], yaw: S.facing(-line[0], -line[1]), y: ground };
      const bodyA = add(K[by].P.ready, { lean: .08, hips: [0, .02, .06] }), bodyB = add(K[to_].P.ready, { lean: .1, hips: [0, .04, .05] });
      const bind = (y, dl, lean) => S.bindPoses(att, def, { point: [mid[0] + line[0] * dl, ground + y, mid[1] + line[1] * dl], marks: [mA, mB], poses: [add(bodyA, { lean: lean[0] }), add(bodyB, { lean: lean[1] })], angle: 56, along: [.6, .6] });
      const B0 = bind(1.76, .02, [0, 0]), B1 = bind(1.7, .1, [.08, -.06]), B2 = bind(1.74, -.02, [-.03, .05]), B3 = bind(1.68, .14, [.1, -.2]);
      const ks = sc[by].keys, hit = ks.findLast(k => k.name === 'hit' && k.f === f), held = ks.findLast(k => k.name === 'held' && k.f === f + hold);
      if (hit) hit.pose = B0.a; if (held) held.pose = B2.a; sc[by].touch().key(f + 3, B3.a, 'out').key(f + Math.round(hold / 2) + 1, B1.a, 'smooth');
      sc[to_].key(f - 5, rest[to_]).key(f + 1, B0.b, 'in', 'caught').key(f + 3, add(B3.b, { headPitch: -.12 }), 'out', 'gives').key(f + Math.round(hold / 2) + 1, B1.b, 'smooth').key(f + hold, B2.b, 'smooth').key(f + hold + 10, rest[to_], 'smooth');
      sc[by].key(f + hold + 4, K[by].high, 'out', 'out of the bind'); sc[to_].key(f + hold + 4, K[to_].upright, 'out', 'out of the bind'); // (out of it the blades go up and back: the short way to a low guard is through the other man's head)
      st = { attacker: mA, target: mB, apart: D, turn: 0, depth: 0, lands: true, miss: [B0.miss, B1.miss, B2.miss], poses: 0 }; c.stopped = true;
    } else if (over?.has(c)) { const r = over.get(c), D = r.apart; st = { ...(c.stand ?? { depth: null, lands: true, poses: 0, part: null, point: null }), attacker: { x: cur[to_].x - line[0] * D, z: cur[to_].z - line[1] * D, yaw: S.facing(line[0], line[1]) + r.turn, y: ground }, target: { ...cur[to_] }, apart: D, turn: r.turn, first: c.stand?.first ?? c.stand?.apart ?? D }; }
    else if (over && c.stand) st = c.stand;
    else {
      const poseA = sc[by].pose(fr(f)), poseB = sc[to_].pose(fr(f));
      st = stand(att, poseA, def, poseB, { tool: c.tool, on: c.on, bite: e.bite ?? (take === 'void' ? -.2 : null), mark: cur[to_], line, ground, place, at: fr(f), aim: c.tool !== 'board' });
      if (!st.lands && take !== 'void') { problems.push(`${c.name}: at no distance does it meet what it is for (aim the blow or change the other man's pose)`); c.lands = false; }
    }
    stands[c.name] = st; c.stand = st; c.line = line;
    const A1 = { x: st.attacker.x, z: st.attacker.z }, dist = Math.hypot(A1.x - cur[by].x, A1.z - cur[by].z), go = Math.max(12, Math.ceil(dist / .055));
    pushKey(by, { f: Math.max(mk[by].at(-1).f + 1, f - 3 - go), ...cur[by] });
    pushKey(by, { f: f - 3, ...A1, yaw: st.turn, ease: 'smooth' });
    cur[by] = A1;
    // what the blow does to where they stand
    if (take === 'brace') { const p = push; pushKey(to_, { f, ...cur[to_] }); cur[to_] = { x: cur[to_].x + line[0] * p, z: cur[to_].z + line[1] * p }; cur[by] = { x: A1.x + line[0] * p, z: A1.z + line[1] * p }; pushKey(to_, { f: f + 8, ...cur[to_], ease: 'out' }); pushKey(by, { f, ...A1, yaw: st.turn }); pushKey(by, { f: f + 8, ...cur[by], yaw: st.turn, ease: 'out' }); pushKey(by, { f: f + hold, ...cur[by], yaw: st.turn }); }
    else if (take === 'stagger' || take === 'disarm') { pushKey(by, { f: f + hold, ...A1, yaw: st.turn }); pushKey(to_, { f, ...cur[to_] }); cur[to_] = { x: cur[to_].x + line[0] * push, z: cur[to_].z + line[1] * push }; pushKey(to_, { f: f + 10, ...cur[to_], ease: 'out' }); }
    else if (take === 'fold') { pushKey(by, { f: f + hold, ...A1, yaw: st.turn }); pushKey(to_, { f: f + hold, ...cur[to_] }); cur[to_] = { x: cur[to_].x + line[0] * push, z: cur[to_].z + line[1] * push }; pushKey(to_, { f: f + hold + 12, ...cur[to_], ease: 'out' }); }
    else pushKey(by, { f: f + hold, ...A1, yaw: st.turn });
    // the distance opens again (a heavy blow resets it); a flurry stays in
    const next = EX.find(x => x.by !== undefined && x.f > f), gap = Math.hypot(cur.b.x - cur.a.x, cur.b.z - cur.a.z), fBack = f + hold + c.frames.settle + 10;
    if (take !== 'down' && gap < guard - .25 && (!next || next.f - 22 > fBack)) { const l = lineOf(), s2 = by === 'a' ? -1 : 1, backBy = guard - gap; pushKey(by, { f: f + hold + 2, ...cur[by], yaw: st.turn }); cur[by] = { x: cur[by].x + l[0] * s2 * backBy, z: cur[by].z + l[1] * s2 * backBy }; pushKey(by, { f: fBack, ...cur[by], ease: 'smooth' }); }
  }
  for (const k of ['a', 'b']) pushKey(k, { f: Math.max(NF, mk[k].at(-1).f + 1), ...cur[k] });
  const bare = { a: S.markPath(mk.a, { t0 }), b: S.markPath(mk.b, { t0 }) };
  mark = { a: S.markPath(mk.a, { t0, face: t => { const p = bare.b(t); return [p.x, p.z]; } }), b: S.markPath(mk.b, { t0, face: t => { const p = bare.a(t); return [p.x, p.z]; } }) };
  perf0 = { a: sc.a.perf(mark.a), b: sc.b.perf(mark.b) };
  }
  // ---- stands solved once: a table of what each contact's stand found ({ key: { apart, turn } }, from pair.table() of an earlier run with the same figures) lays the marks
  //      without a search; each contact is then checked by one measure and solved afresh only if it is off (a pose, a kit or a figure has changed)
  const keyOf = c => `${name}|${c.f}|${c.blow}`, wantOf = c => (c.take === 'parry' ? -.02 : c.e.bite ?? (c.take === 'void' ? -.2 : c.on === 'board' ? .015 : c.tool === 'board' || c.tool === 'hand' ? 0 : .05));
  const optsOf = c => (c.take === 'parry' ? { tool: 'blades' } : { tool: c.tool, on: c.on, parts: c.on === 'body' && (c.tool === 'blade' || c.tool === 'head') ? BODY_PARTS : null });
  // (what a paused frame may show: a blade 1-8 cm in a body, 0-3 cm past a board's face, two blades within 4.5 cm; a blow that is voided 17-23 cm short)
  const acceptOf = c => (c.take === 'parry' ? [-.045, .01] : c.take === 'void' ? [wantOf(c) - .03, wantOf(c) + .03] : c.on === 'board' ? [0, .03] : c.tool === 'board' || c.tool === 'hand' ? [-.012, .02] : [.01, .08]);
  const bareOf = ({ x, z, yaw, y, ...q }) => q;
  /** A contact stood again by the bodies as they are played on its frame, feet and all (the same turn, the distance found again). */
  const restand = c => { const t = fr(c.f), mA = mark[c.by](t), mB = mark[c.to](t), D1 = Math.hypot(mB.x - mA.x, mB.z - mA.z), ln = [(mB.x - mA.x) / D1, (mB.z - mA.z) / D1];
    const s2 = stand(figs[c.by], bareOf(perf0[c.by](t)), figs[c.to], bareOf(perf0[c.to](t)), { tool: c.tool, on: c.on, bite: c.e.bite ?? (c.take === 'void' ? -.2 : null), mark: { x: mB.x, z: mB.z }, line: ln, ground, place, at: t, aim: false, turn: c.stand.turn });
    return { ...s2, was: D1, line: ln }; };
  let passes = 1, solved = 0;
  if (table) { const over = new Map(); for (const c of contacts) { const r = table[keyOf(c)]; if (r && c.take !== 'parry') over.set(c, r); } lay(over.size === contacts.filter(c => c.take !== 'parry').length ? over : null); if (over.size !== contacts.filter(c => c.take !== 'parry').length) table = null; }
  else lay();
  // ---- no table: every contact stood again by the bodies as they are played on their feet (a foot still 6 cm in the air tips a trunk, and a blade's point is then 18 cm from where
  //      the keyed pose had it), and the marks laid again so the feet step to where the blow lands: twice at most. (The sword-fight test rebuilt its whole fight three times.)
  if (!table) for (let pass = 0; pass < 2; pass++) { const over = new Map(); let worst = 0;
    for (const c of contacts) { if (c.take === 'parry' || !c.lands) continue; const s2 = restand(c); if (s2.lands && Math.abs(s2.was - s2.apart) < .6) { over.set(c, { apart: s2.apart, turn: c.stand.turn }); worst = Math.max(worst, Math.abs(s2.was - s2.apart)); } else over.set(c, { apart: c.stand.apart, turn: c.stand.turn }); }
    if (worst < .015) break; lay(over); passes++; }
  // ---- the last centimetres: the whole body, feet and all, over the ten frames before the contact (hips moved over planted feet do not answer in a lunge, whose legs are at full stretch)
  const shifted = (k, p, d) => (!d || (!d[0] && !d[1]) || p.x === undefined ? p : { ...p, x: p.x + d[0], z: p.z + d[1] });
  const fixAt = (k, t) => { let dx = 0, dz = 0; for (const x of fixes) { if (x.k !== k || t <= x.t0 || t >= x.t3) continue; const w = t < x.t1 ? smooth((t - x.t0) / (x.t1 - x.t0)) : t <= x.t2 ? 1 : 1 - smooth((t - x.t2) / (x.t3 - x.t2)); let d = x.d[0]; if (x.d.length > 1 && t > x.t1) { const n = (t - x.t1) * FPS; let j = 0; while (j < x.at.length - 2 && n > x.at[j + 1]) j++; const u = clamp((n - x.at[j]) / Math.max(1e-6, x.at[j + 1] - x.at[j])); d = [lerp(x.d[j][0], x.d[j + 1][0], u), lerp(x.d[j][1], x.d[j + 1][1], u)]; } dx += d[0] * w; dz += d[1] * w; } return [dx, dz]; };
  const perf1 = { a: t => shifted('a', perf0.a(t), fixAt('a', t)), b: t => shifted('b', perf0.b(t), fixAt('b', t)) };
  const showAt = t => { play(a, perf1.a(t), t); play(b, perf1.b(t), t); a.updateMatrixWorld(true); b.updateMatrixWorld(true); };
  for (const c of contacts) {
    if (!c.lands) continue;
    const parry = c.take === 'parry', att = figs[c.by], def = figs[c.to], want = wantOf(c), opts = optsOf(c), ok = acceptOf(c);
    // on the contact frame, and through a hold (a press, a thrust held in him) at its middle and its end
    const held = c.take === 'brace' || c.take === 'fold' || parry, at = !held || parry ? [0] : Array.from({ length: c.hold + 1 }, (_, i) => i).filter(i => c.stop || i % 2 === 0 || i === c.hold); // (a press on a board is followed every second frame, every frame under a hit-stop (its catch-up plays the hold's frames between the pair's own), and a frame is left as the one before had it while the blade is 0-3 cm past the face, or 1-8 cm in the man a thrust is held in: followed frame by frame the body jittered 4-10 cm a frame; a bind is brought together on its first frame and left)
    const fix = { k: c.by, t0: fr(c.f - 10), t1: fr(c.f), t2: fr(c.f + (held ? c.hold : 2)), t3: fr(c.f + (held ? c.hold : 2) + 10), d: at.map(() => [0, 0]), at }; fixes.push(fix);
    const depthAt = (j, d) => { const keep = fix.d[j]; fix.d[j] = d; showAt(fr(c.f + at[j])); const v = meet(att, def, opts).depth; fix.d[j] = keep; return v; };
    const perp = [-c.line[1], c.line[0]];
    at.forEach((n, j) => {
      if (j) fix.d[j] = fix.d[j - 1].slice(); // (what held the frame before holds this one, unless it is off)
      let v0 = depthAt(j, fix.d[j]);
      if (j ? v0 >= ok[0] && v0 <= ok[1] : Math.abs(want - v0) < .004) return;
      // off on the contact frame of a blade or a head by more than a step can mend (it skewers what it should bite): stood again as it is played
      if (!j && !parry && (table || Math.abs(want - v0) > .03)) { const s2 = restand(c); solved++; if (s2.lands && Math.abs(s2.was - s2.apart) < .45) { fix.d[0] = [s2.line[0] * (s2.was - s2.apart), s2.line[1] * (s2.was - s2.apart)]; v0 = depthAt(0, fix.d[0]); } }
      // then up the slope of the depth, along the line of the blow and across it (a head that comes in from the side answers to the step across)
      const base = j ? fix.d[j - 1] : [0, 0], cap = j ? .2 : .3; // (through a press he comes on with the board: the two are driven over the ground on their own feet, and what is between them changes by up to 18 cm in two frames)
      for (let it = 0; it < 3 && Math.abs(want - v0) > .004; it++) {
        const d = fix.d[j], ga = (depthAt(j, [d[0] + c.line[0] * .01, d[1] + c.line[1] * .01]) - v0) / .01, gp = (depthAt(j, [d[0] + perp[0] * .01, d[1] + perp[1] * .01]) - v0) / .01, g2 = ga * ga + gp * gp; if (g2 < .04) break;
        const k = clamp((want - v0) / g2, -.4, .4); let nd = [d[0] + c.line[0] * clamp(k * ga, -.1, .1) + perp[0] * clamp(k * gp, -.1, .1), d[1] + c.line[1] * clamp(k * ga, -.1, .1) + perp[1] * clamp(k * gp, -.1, .1)];
        const off = Math.hypot(nd[0] - base[0], nd[1] - base[1]); if (off > cap) nd = [base[0] + (nd[0] - base[0]) * cap / off, base[1] + (nd[1] - base[1]) * cap / off];
        const v1 = depthAt(j, nd); if (globalThis.__meleeDebug) console.log('   fix', c.name, '+' + n, 'it', it, 'v0', v0.toFixed(3), 'v1', v1.toFixed(3), 'ga', ga.toFixed(2), 'gp', gp.toFixed(2)); if (Math.abs(want - v1) >= Math.abs(want - v0)) break; fix.d[j] = nd; v0 = v1;
      }
      // (a point deep in a man is nearest a face the line of the blow does not cross: the depth has no slope along it. Then he is drawn back or brought on along the line, 2 cm at a time, until the blade is where a paused frame may show it)
      if (j && !(v0 >= ok[0] && v0 <= ok[1])) { const sgn = v0 > ok[1] ? -1 : 1, d0 = fix.d[j]; for (let k = 1; k <= 8; k++) { const nd = [d0[0] + c.line[0] * sgn * .02 * k, d0[1] + c.line[1] * sgn * .02 * k], v1 = depthAt(j, nd); if (v1 >= ok[0] && v1 <= ok[1]) { fix.d[j] = nd; v0 = v1; break; } } }
    });
  }
  // ---- a man thrown down: from the pose and the place he stood in on the contact frame, and he stays
  for (const c of contacts) {
    if (c.take !== 'down') continue;
    const k = c.to, from0 = perf1[k](c.t), th = c.e.throw?.turn ?? 0, dir = c.e.throw?.dir ?? [c.line[0] * Math.cos(th) - c.line[1] * Math.sin(th), c.line[0] * Math.sin(th) + c.line[1] * Math.cos(th)], yaw0 = from0.yaw; // (throw.turn: radians off the line of the blow)
    falls[k] = S.knockdown(figs[k], { at: c.t, from: [from0.x, from0.z], dir, dist: c.e.throw?.dist ?? c.e.push ?? TAKES.down.push, apex: c.e.throw?.apex ?? .45, slide: c.e.throw?.slide ?? .6, ground, yaw: yaw0, air: c.e.throw?.air ?? 10, from0 });
    falls[k].at = c.t; c.fall = falls[k];
  }
  const perf = { a: t => (falls.a && t >= falls.a.at ? falls.a(t) : perf1.a(t)), b: t => (falls.b && t >= falls.b.at ? falls.b(t) : perf1.b(t)) };
  // ---- where each blow lands, read from what strikes on its contact frame
  const impacts = [], blows = [], events = [];
  const clock = hitStop(contacts.map(c => ({ t: c.t, weight: c.weight, stop: c.stop })));
  for (const c of contacts) {
    play(a, perf.a(c.t), c.t); play(b, perf.b(c.t), c.t); a.updateMatrixWorld(true); b.updateMatrixWorld(true);
    const att = figs[c.by], def = figs[c.to];
    const m = c.take === 'parry' ? { ...bladeGap(att, def), depth: 0 } : meet(att, def, { tool: c.tool, on: c.on, parts: c.on === 'body' && (c.tool === 'blade' || c.tool === 'head') ? BODY_PARTS : null });
    if (c.take === 'parry') { c.gap = m.gap; c.depth = -m.gap; } else c.depth = m.depth;
    c.point = m.point ? m.point.toArray() : att.props.tip.getWorldPosition(V()).toArray();
    c.dir = [c.line[0], .3, c.line[1]];
    blows.push({ at: c.t, by: att, to: def, kind: c.kind === 'axe' ? (c.on === 'board' ? 'press' : 'cut') : c.kind, axe: c.kind === 'axe', tool: c.tool, on: c.on, name: c.name, hold: c.take === 'brace' || c.take === 'fold' ? c.hold : 0, stop: c.stop, ...(c.take === 'void' ? { unfelt: true } : {}), ...(c.stopped ? { stopped: true } : {}), pair: name, point: c.point, weight: c.weight, take: c.take });
    impacts.push({ t: c.t, weight: c.weight, by: att.name, to: def.name, at: c.point, dir: c.dir, stop: c.stop, felt: c.take !== 'void', pair: name, take: c.take, on: c.on, kind: c.kind });
    if (c.take === 'brace' || c.take === 'stagger') events.push({ t: c.t + F, kind: 'skid', at: [perf[c.to](c.t).x, ground, perf[c.to](c.t).z], dir: [c.line[0], c.line[1]], strength: .7, n: 7, low: .3, back: .3, size: .5 });
    if (c.fall) for (const ev of c.fall.events) events.push({ ...ev, n: ev.kind === 'land' ? 16 : 5, low: .35, size: .6, who: figs[c.to].name });
    if (c.take === 'disarm') drops.push({ t: c.t, who: c.to, from: figs[c.to].props.weapon.getWorldPosition(V()).toArray(), dir: c.line });
  }
  const stateOf = (k, t) => {
    let s = 'standing';
    for (const c of contacts) {
      if (c.to === k && t >= c.t) { if (c.take === 'down') return 'down'; if (c.take === 'disarm') s = 'disarmed'; if (t < c.t + (TAKES[c.take].free + (c.take === 'fold' ? c.hold : 0)) * F && TAKES[c.take].state === 'staggered') s = 'staggered'; }
      if (c.by === k) { if (t >= fr(c.f0) && t < fr(c.f - c.frames.strike)) s = s === 'disarmed' ? s : 'winding'; else if (t >= fr(c.f - c.frames.strike) && t <= c.t) s = 'striking'; else if (t > c.t && t <= fr(c.f + c.hold)) s = 'holding'; }
    }
    return s;
  };
  /** Is he being driven back over the ground by a blow just now (pushed under a press, staggering from a cut or a bash)? His heels skid: the film draws dust, the checks do not call it a slide. */
  const driven = (k, t) => contacts.some(c => c.to === k && (c.take === 'brace' || c.take === 'stagger' || c.take === 'disarm') && t > c.t && t < c.t + 11 * F);
  const pair = {
    name, a, b, figs, kits: K, t0, to, contacts, blows, impacts, events, drops, stands, problems, clock, marks: mark, falls, fixes, driven,
    /** What each contact's stand found, to hand to createPair({ table }) next time: the marks are then laid without a search. */
    table: () => Object.fromEntries(contacts.filter(c => c.take !== 'parry' && c.stand).map(c => [keyOf(c), { apart: +c.stand.apart.toFixed(4), turn: +c.stand.turn.toFixed(4) }])),
    solve: { passes, solved, table: !!table },
    pose: t => { const tt = clock(t); return { a: perf.a(tt), b: perf.b(tt) }; },
    perf,
    draw(t, only = null) { const tt = clock(t); for (const k of ['a', 'b']) { if (only && !only.includes(figs[k])) continue; const q = perf[k](tt); // (one man at a time: working out a performance poses its figure at the origin, to read the hand; play him straight after)
      play(figs[k], q, t, q.lie ? { lie: q.lie } : q.skid || driven(k, tt) ? { skid: true } : undefined); figs[k].userData.airborne = !!q.airborne; } },
    where(t) { const tt = clock(t), w = {}; for (const k of ['a', 'b']) { const f = falls[k]; if (f && tt >= f.at) { const p = f.place(tt); w[k] = { x: p.x, z: p.z, yaw: mark[k](f.at).yaw, down: true }; } else w[k] = mark[k](tt); } w.mid = [(w.a.x + w.b.x) / 2, (w.a.z + w.b.z) / 2]; const n = Math.hypot(w.b.x - w.a.x, w.b.z - w.a.z) || 1; w.line = [(w.b.x - w.a.x) / n, (w.b.z - w.a.z) / n]; return w; },
    next: t => contacts.find(c => c.t >= t - 1e-6) ?? null,
    state: (who, t) => stateOf(who === a || who === 'a' ? 'a' : 'b', clock(t)),
    free(who, t) { const k = who === a || who === 'a' ? 'a' : 'b', s = stateOf(k, clock(t)); return s === 'standing' || s === 'disarmed'; },
    roleOf: fig => (fig === a ? 'a' : fig === b ? 'b' : null),
  };
  return pair;
}
/** A shove with the empty hand (a man who has lost his weapon): the bash's body, the free arm driven out straight, palm first. */
function shoveOf(fig, kit) {
  const side = kit.hand === 'L' ? 'R' : 'L', P = kit.P, mir = kit.hand === 'L';
  const W = add(P.shieldBrace ?? P.ready, { twist: mir ? -.35 : .35, lean: -.06, hips: [0, -.06, .04] }), H = add(P.lunge, { hips: [0, -.12, -.12], twist: mir ? .3 : -.3, lean: -.04 });
  const wind = { ...W, ...A.reach(fig, W, { side, toward: [mir ? .25 : -.25, -.3, .6], extend: .5, blade: null }) }, hit = { ...H, ...A.reach(fig, H, { side, toward: [mir ? -.08 : .08, 0, 1], extend: 1, blade: null }) };
  return { kind: 'bash', wind: { ...wind, footL: P.lunge.footL }, hit, frames: { ...S.BLOW_FRAMES.bash } };
}

// ------------------------------------------------------------------ several pairs on one ground
/**
 * A melee: createMelee({ pairs, loose, gait }) -> melee. A fighter belongs, at any time, to the latest of his pairs
 * that has begun: so a man who finishes his opponent in one pair is handed to the next by giving the next pair a t0
 * and a start mark where the first leaves him (leave(pair, who): when he is free, and where). loose: [{ fig, from, to,
 * walk: t => a cineGait sample, keys: w => rig keys }] poses a fighter who belongs to no pair yet (a run in), with
 * gait(fig, w, t, keys).
 *   melee.draw(t, { only, skip })   poses every fighter (only / skip: lists of figures)
 *   melee.where(fig, t)             { x, z, yaw, down }
 *   melee.state(fig, t)             as pair.state, and 'down' for good once any of his pairs has thrown him down
 *   melee.owner(fig, t)             the pair that poses him then
 *   melee.contacts, .blows, .impacts, .events   everybody's, in time order
 *   melee.downs                     [{ who, t, pair }]
 *   melee.problems                  a fighter handed on while he is not free, or to a mark he is not on (cuts: [t]: the
 *                                   times at which a new scene begins and a fighter may be somewhere else)
 */
export function createMelee({ pairs = [], loose = [], gait = null, cuts = [] } = {}) {
  const figs = [...new Set([...pairs.flatMap(p => [p.a, p.b]), ...loose.map(l => l.fig)])];
  const pairsOf = new Map(figs.map(f => [f, pairs.filter(p => p.a === f || p.b === f).sort((p, q) => p.t0 - q.t0)]));
  const looseAt = (fig, t) => loose.find(l => l.fig === fig && t >= l.from - 1e-9 && t < l.to - 1e-9) ?? null;
  const owner = (fig, t) => { const L = pairsOf.get(fig) ?? []; let o = null; for (const p of L) if (t >= p.t0 - 1e-9) o = p; return o ?? L[0] ?? null; };
  const downs = []; for (const p of pairs) for (const c of p.contacts) if (c.take === 'down') downs.push({ who: p.figs[c.to], t: c.t, pair: p.name });
  const downAt = (fig, t) => downs.some(d => d.who === fig && t >= d.t);
  const problems = pairs.flatMap(p => p.problems);
  for (const [fig, L] of pairsOf) for (let i = 1; i < L.length; i++) {
    const prev = L[i - 1], nx = L[i], t = nx.t0;
    if (cuts.some(c => Math.abs(c - t) < 1e-6) || loose.some(l => l.fig === fig && Math.abs(l.to - t) < 1e-6)) continue; // (a new scene begins on a cut, or he has run there: seen)
    if (downAt(fig, t)) problems.push(`${fig.name} is down from ${downs.find(d => d.who === fig).t.toFixed(2)} s and is handed to ${nx.name} at ${t.toFixed(2)} s`);
    else if (!prev.free(fig, t)) problems.push(`${fig.name} is handed from ${prev.name} to ${nx.name} at ${t.toFixed(2)} s while he is ${prev.state(fig, t)}`);
    const w0 = prev.where(t)[prev.roleOf(fig)], w1 = nx.where(t)[nx.roleOf(fig)], d = Math.hypot(w0.x - w1.x, w0.z - w1.z);
    if (d > .15) problems.push(`${fig.name} is ${d.toFixed(2)} m from where ${prev.name} leaves him when ${nx.name} takes him at ${t.toFixed(2)} s`);
  }
  const byT = (a, b) => (a.t ?? a.at) - (b.t ?? b.at);
  const melee = {
    pairs, loose, fighters: figs, downs, problems, owner,
    contacts: pairs.flatMap(p => p.contacts.map(c => ({ ...c, pair: p.name, byFig: p.figs[c.by], toFig: p.figs[c.to] }))).sort(byT),
    blows: pairs.flatMap(p => p.blows).sort(byT), impacts: pairs.flatMap(p => p.impacts).sort(byT), events: pairs.flatMap(p => p.events).sort(byT),
    draw(t, { only = null, skip = null } = {}) {
      for (const fig of figs) {
        if ((only && !only.includes(fig)) || (skip && skip.includes(fig))) continue;
        const l = looseAt(fig, t);
        if (l) { const w = l.walk(t); gait(fig, w, t, l.keys ? l.keys(w, t) : {}); fig.userData.airborne = false; continue; }
        owner(fig, t)?.draw(t, [fig]);
      }
    },
    where(fig, t) { const l = looseAt(fig, t); if (l) { const w = l.walk(t); return { x: w.x, z: w.z, yaw: w.yaw }; } const p = owner(fig, t); return p ? p.where(t)[p.roleOf(fig)] : null; },
    state(fig, t) { if (downAt(fig, t)) return 'down'; if (looseAt(fig, t)) return 'running'; const p = owner(fig, t); return p ? p.state(fig, t) : 'standing'; },
    pair: n => pairs.find(p => p.name === n),
  };
  return melee;
}
/** When and where a fighter can be handed on from a pair: leave(pair, who) -> { t, f, x, z, yaw } (after his last blow's hold and recovery, or his last take). */
export function leave(pair, who) {
  const k = pair.roleOf(who) ?? who; let f = 0;
  for (const c of pair.contacts) { if (c.by === k) f = Math.max(f, c.f + c.hold + (c.take === 'down' ? 6 : c.frames.settle)); if (c.to === k) f = Math.max(f, c.f + (TAKES[c.take].free === Infinity ? 0 : TAKES[c.take].free) + (c.take === 'fold' ? c.hold : 0)); }
  const t = pair.t0 + f * F, w = pair.marks[k](t);
  return { t, f, x: w.x, z: w.z, yaw: w.yaw };
}
/**
 * One against several: gauntlet(hero, foes, { kits: { hero, foes: [kit, ...] }, t0, to, at: { x, z } (where he stands),
 * entries: [{ foe: index, from: [x, z] (where that man comes from), arrive: frame (from t0) on which he is in reach
 * and his pair begins, script: [exchanges with by: 'hero' | 'foe', their f counted from his arrival] }], play, route,
 * runKeys, ground, guard, speed = 4.2 }) -> { pairs, loose, problems } for createMelee. Each foe runs in from his own
 * side (route: cineGait's; runKeys(fig, w): cineActing.runStyle's keys), the pairs follow each other on the hero, who
 * is handed from one to the next where the last leaves him. The references (FR 10:07.2-10:09.4): three men arrive 18
 * and 35 frames apart, each from a different side, each ended by a different blow (a thrust held 9 frames, a
 * two-handed thrust held 17, a blow from below that throws the third out of the frame), a whip of 4-5 frames between;
 * in five of ten such blows the next enemy is in the frame, running in, before the hold ends.
 */
export function gauntlet(hero, foes, { kits, t0 = 0, to, at, entries, play, route = null, ground = 0, guard = 2.3, speed = 4.2, seed = 3, runKeys = null, name = 'gauntlet', enter = null, drift = 0 } = {}) {
  const pairs = [], loose = [], problems = []; let here = { ...at }, handed = enter;
  const bare = ({ x, z, yaw, y, ...q }) => q;
  const E = [...entries].sort((p, q) => p.arrive - q.arrive);
  E.forEach((en, i) => {
    const foe = foes[en.foe], tA = t0 + en.arrive * F;
    if (pairs.length) { const prev = pairs.at(-1), l = leave(prev, hero); if (l.t > tA + 1e-6) problems.push(`${name}: ${hero.name} is not free of ${prev.name} until ${l.t.toFixed(2)} s; ${foe.name} arrives at ${tA.toFixed(2)} s`); const w = prev.marks[prev.roleOf(hero)](tA); here = { x: w.x, z: w.z }; handed = { a: bare(prev.perf[prev.roleOf(hero)](tA)) }; }
    // (en.at: he is already there, in reach: no run in)
    const src = en.at ?? en.from, dx = src[0] - here.x, dz = src[1] - here.z, d = Math.hypot(dx, dz) || 1, mark = en.at ? { x: en.at[0], z: en.at[1] } : { x: here.x + dx / d * guard, z: here.z + dz / d * guard };
    const script = en.script.map(x => (x.by ? { ...x, by: x.by === 'hero' ? 'a' : 'b' } : x));
    const ran = route && !en.at && kits.foes[en.foe].P.heroStand ? { b: add(kits.foes[en.foe].P.heroStand, { lean: .12 }), frames: { a: 8, b: 6 } } : {}; // (a man who has run in sinks into his guard from standing, over 6 frames: his first blow no earlier than frame 16)
    pairs.push(createPair(hero, foe, { name: `${name} ${i + 1}: ${foe.name}`, kits: [kits.hero, kits.foes[en.foe]], t0: tA, to, start: { a: here, b: mark }, ground, play, script, seed: seed + i * 7, guard, enter: { ...(handed ?? {}), ...ran }, drift }));
    if (route && !en.at) { const run = Math.max(.3, (d - guard) / speed), tR = tA - run, walk = route([[tR - .01, en.from[0], en.from[1]], [tA, mark.x, mark.z]], { leg: foe, accel: .2 }); loose.push({ fig: foe, from: -Infinity, to: tA, walk: t => walk(Math.max(t, tR - .01)), keys: runKeys ? w => runKeys(foe, w) : null, arrive: tA, start: tR }); }
  });
  return { pairs, loose, problems };
}

// ------------------------------------------------------------------ background pairs that go on fighting, cheaply
/** The parts of a rig figure an instanced copy is posed by (ironFigure's makeFigure): each rides its own baked matrix. */
export const SEGMENTS = ['hips', 'torso', 'pelvis', 'chest', 'head', 'armL', 'foreL', 'handL', 'fistL', 'armR', 'foreR', 'handR', 'fistR', 'legL', 'shinL', 'legR', 'shinR'];
/**
 * A pair's performance, baked once: bakePair(pair, { from, to, fps = 30, origin: [x, z], yaw = 0, loop = true }) ->
 * { n, fps, from, loop, names, a, b, marks, contacts } where a and b are Float32Arrays of n x (1 + names.length)
 * matrices (the figure's own, then each segment's, in the world, moved so `origin` is at 0, 0 and turned back by
 * `yaw`), and marks[i] = [ax, az, bx, bz, a down?, b down?]. Posing two full figures costs about 3 ms; reading a baked
 * frame costs nothing: twelve background fighters posed live would be the whole of a frame's time (and the archery
 * test's rank of twelve full figures played at 12-17 frames a second for the drawing alone).
 */
export function bakePair(pair, { from = pair.t0, to = pair.to, fps = FPS, origin = [0, 0], yaw = 0, loop = true } = {}) {
  const n = Math.max(1, Math.round((to - from) * fps)), names = SEGMENTS.filter(k => pair.a[k] && pair.b[k]), W = 1 + names.length;
  const out = { n, fps, from, to, loop, names, a: new Float32Array(n * W * 16), b: new Float32Array(n * W * 16), marks: [], contacts: pair.contacts.filter(c => c.t >= from && c.t < to).map(c => ({ frame: Math.round((c.t - from) * fps), by: c.by, take: c.take, point: [c.point[0] - origin[0], c.point[1], c.point[2] - origin[1]] })) };
  const inv = new T.Matrix4().makeRotationY(-yaw).multiply(new T.Matrix4().makeTranslation(-origin[0], 0, -origin[1])), m = new T.Matrix4();
  for (let i = 0; i < n; i++) {
    const t = from + i / fps; pair.draw(t);
    for (const k of ['a', 'b']) { const fig = pair.figs[k]; fig.updateMatrixWorld(true); m.multiplyMatrices(inv, fig.matrixWorld).toArray(out[k], i * W * 16); names.forEach((s, j) => m.multiplyMatrices(inv, fig[s].matrixWorld).toArray(out[k], (i * W + 1 + j) * 16)); }
    const w = pair.where(t); out.marks.push([w.a.x - origin[0], w.a.z - origin[1], w.b.x - origin[0], w.b.z - origin[1], w.a.down ? 1 : 0, w.b.down ? 1 : 0]);
  }
  return out;
}
/**
 * An instanced figure that is posed by baked matrices: crowdOf(scene, modelCrowd, template, n, { shadow }) ->
 * { draw(list), hide(), size, shown } where list is [{ root: Matrix4, world: { segment: Matrix4 } }]. modelCrowd is
 * cineCrowd.js's (passed in, so this module loads without a document): one instanced mesh per segment and surface over
 * a texture atlas, about a dozen draw calls for any number of copies. The template is a figure built as the fighters
 * that were baked (the same makeFigure spec), dressed and armed.
 */
export function crowdOf(scene, modelCrowd, template, n, { shadow = false } = {}) {
  const segments = Object.fromEntries(SEGMENTS.filter(k => template[k]).map(k => [k, template[k]]));
  const crowd = modelCrowd(scene, template, n, { segments, props: [], shadow });
  return { crowd, size: n, shown: 0, draw(list) { this.shown = crowd.draw(list); return this.shown; }, hide() { crowd.hide(); this.shown = 0; } };
}
/**
 * Background fights from baked performances: createBackdrop({ slots, crowds }) -> { draw(t, o), figures(t), slots }.
 *   slots   [{ bake, at: [x, z], yaw, phase (frames into the loop at t = 0), a: 'qi', b: 'raider' (which crowd draws
 *             each fighter), from, to (seconds it is there) }]
 *   crowds  { name: crowdOf(...) }
 * A loop is a short run of real exchanges (a pair made by createPair whose marks end where they began); every slot
 * plays it from its own frame, so no two pairs are in one pose (auditMelee: same-pose), nobody stands in a rank and
 * nobody waits. A bake with loop: false is played once, in film time (a fight the lens has left, going on behind).
 * figures(t): [{ x, z, y, slot, who, frame, bake, down }] for the checks (a crowd's figures, where they are).
 */
export function createBackdrop({ slots = [], crowds = {}, ground = 0 } = {}) {
  const pool = slots.map(s => ({ a: { root: new T.Matrix4(), world: Object.fromEntries(s.bake.names.map(k => [k, new T.Matrix4()])) }, b: { root: new T.Matrix4(), world: Object.fromEntries(s.bake.names.map(k => [k, new T.Matrix4()])) }, M: new T.Matrix4().makeTranslation(s.at[0], s.y ?? 0, s.at[1]).multiply(new T.Matrix4().makeRotationY(s.yaw ?? 0)) }));
  const frameOf = (s, t) => { const b = s.bake; if (!b.loop) return Math.max(0, Math.min(b.n - 1, Math.round((t - b.from) * b.fps))); const f = Math.round(t * b.fps) + (s.phase ?? 0); return ((f % b.n) + b.n) % b.n; };
  const active = (s, t) => t >= (s.from ?? -Infinity) && t < (s.to ?? Infinity);
  const back = {
    slots, crowds, frameOf, active,
    draw(t, { skip = null } = {}) {
      const lists = Object.fromEntries(Object.keys(crowds).map(k => [k, []]));
      slots.forEach((s, si) => {
        if (!active(s, t) || (skip && skip.includes(s))) return;
        const b = s.bake, W = 1 + b.names.length, fr = frameOf(s, t), P = pool[si];
        for (const k of ['a', 'b']) { const side = s[k]; if (!side || !lists[side]) continue; const src = b[k], o = fr * W * 16, e = P[k];
          e.root.fromArray(src, o).premultiply(P.M); b.names.forEach((nm, j) => e.world[nm].fromArray(src, o + (1 + j) * 16).premultiply(P.M)); lists[side].push(e); }
      });
      for (const [k, c] of Object.entries(crowds)) c.draw(lists[k]);
    },
    figures(t) {
      const out = [];
      slots.forEach((s, si) => { if (!active(s, t)) return; const fr = frameOf(s, t), m = s.bake.marks[fr], c = Math.cos(s.yaw ?? 0), sn = Math.sin(s.yaw ?? 0);
        for (const [k, i] of [['a', 0], ['b', 2]]) { if (!s[k]) continue; out.push({ x: s.at[0] + m[i] * c + m[i + 1] * sn, z: s.at[1] - m[i] * sn + m[i + 1] * c, y: ground, slot: si, who: k, frame: fr, bake: s.bake, down: !!m[4 + i / 2], kind: 'foot', r: .45 }); } });
      return out;
    },
    hide() { for (const c of Object.values(crowds)) c.hide(); },
  };
  return back;
}

// ------------------------------------------------------------------ the relay: the action handed on, as data
/**
 * relay(melee, steps) -> the steps, each measured. A step: { at (s: the cut, or the first frame of a whip), from, to
 * (pair names), by: 'cut' | 'whip' | 'body' | 'runner', who, frames (a whip's) }.
 *   cut     on a blow: the cut comes in the hold of the blow that ends the first fight's beat (FR 10:57.17: one frame
 *           after the contact), and the fight it goes to is already in a wind-up
 *   whip    4-8 frames of whip-pan from one pair to the next (whipTo); the next contact lands 3-6 frames after it
 *   body    a man thrown from the first fight toward the second: the lens goes with him
 *   runner  a fighter who has finished his man turns on the next (createMelee hands him on)
 * Measured for each: since (frames since the first fight's last contact), until (frames to the next contact of the
 * fight it goes to), ok (until <= MELEE_LIMITS.relayIn, plus a whip's own frames, and the first fight had a contact
 * in the 24 frames before).
 */
export function relay(melee, steps, { limits = {} } = {}) {
  const L = { ...MELEE_LIMITS, ...limits };
  return steps.map(s => {
    const A_ = melee.pair(s.from), B_ = melee.pair(s.to), last = A_ ? [...A_.contacts].reverse().find(c => c.t <= s.at + 1e-6) : null, next = B_ ? B_.next(s.at) : null;
    const since = last ? Math.round((s.at - last.t) / F) : null, until = next ? Math.round((next.t - s.at) / F) : null;
    return { ...s, since, until, ok: until !== null && until <= L.relayIn + (s.by === 'whip' ? (s.frames ?? 8) : 0) && (since === null || since <= 24) };
  });
}

// ------------------------------------------------------------------ the set answers: what a body breaks stays broken
/**
 * createBreakable(scene, { pieces: [{ size: [w, h, d], at: [x, y, z], yaw, color, loose }], breakAt (s), hit: [x, y,
 * z], dir: [dx, dz], radius = 1.2, ground = y | (x, z) => y, energy = 1, seed, hidden (not drawn until it breaks: a
 * board's halves) }) -> { update(t), solid(t), broken(t), wreck, events, mesh }. One instanced mesh for the whole
 * thing. Until breakAt every piece stands; from that frame the pieces within `radius` of the hit are thrown the way the
 * body went, on arcs (gravity 9.8), tumbling, land, slide to rest in 6 frames and lie there for the rest of the film:
 * its state is a function of time, so a later shot finds it broken (FIGHT_SCENES.md, "Solid things"). solid(t): the
 * boxes still standing ([{ min, max }], for a film's solids check); wreck: where each thrown piece lies.
 */
export function createBreakable(scene, { pieces, breakAt = Infinity, hit = [0, 0, 0], dir = [1, 0], radius = 1.2, ground = 0, energy = 1, seed = 1, hidden = false, name = 'breakable', roughness = .85 } = {}) {
  const G = typeof ground === 'function' ? ground : () => ground, n = pieces.length;
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ roughness, metalness: .02 }), n);
  mesh.name = name; mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; scene?.add(mesh);
  const col = new T.Color(), dn = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / dn, dz = dir[1] / dn, HIT = V(...hit);
  const R = pieces.map((p, i) => {
    const at = V(...p.at), thrown = p.loose !== false && at.distanceTo(HIT) <= radius, r = k => A.rnd(seed * 31 + i, k);
    const up = 2.2 + 2.4 * r(1), out = (2.6 + 3.2 * r(2)) * energy, side = (r(3) - .5) * 2.4 * energy;
    const v = V(dx * out - dz * side, up * Math.sqrt(energy), dz * out + dx * side);
    // it lands lying on its longest side: the height of its middle above the ground is then half its smallest size
    const small = Math.min(...p.size), g0 = G(at.x, at.z), tl = (v.y + Math.sqrt(v.y * v.y + 2 * 9.8 * Math.max(0, at.y - g0 - small / 2))) / 9.8;
    const land = V(at.x + v.x * tl, 0, at.z + v.z * tl), slide = .25 + .35 * r(4), end = V(land.x + v.x * slide * .12, 0, land.z + v.z * slide * .12);
    end.y = G(end.x, end.z) + small / 2 + .01; land.y = G(land.x, land.z) + small / 2 + .01;
    const spin = V((r(5) - .5) * 14, (r(6) - .5) * 10, (r(7) - .5) * 14), lie = new T.Quaternion().setFromEuler(new T.Euler(p.size[1] > p.size[0] && p.size[1] > p.size[2] ? PI / 2 : 0, r(8) * 6.283, 0, 'YXZ'));
    mesh.setColorAt(i, col.set(p.color ?? 0x7a5a36));
    return { p, at, thrown, v, tl, land, end, spin, lie, q0: new T.Quaternion().setFromEuler(new T.Euler(0, p.yaw ?? 0, 0)) };
  });
  const m = new T.Matrix4(), q = new T.Quaternion(), s = V(), pos = V(), e = new T.Euler(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
  return {
    mesh, name, breakAt, pieces: R,
    broken: t => t >= breakAt,
    /** Where piece i is at t: { pos: [x, y, z], thrown, flying, lying }. */
    at(i, t) { const r = R[i], tau = t - breakAt; if (tau < 0 || !r.thrown) return { pos: r.at.toArray(), thrown: false, flying: false, lying: false }; if (tau < r.tl) return { pos: [r.at.x + r.v.x * tau, r.at.y + r.v.y * tau - 4.9 * tau * tau, r.at.z + r.v.z * tau], thrown: true, flying: true, lying: false }; const k = smooth((tau - r.tl) / .2); return { pos: r.land.clone().lerp(r.end, k).toArray(), thrown: true, flying: false, lying: true }; },
    update(t) {
      const tau = t - breakAt;
      R.forEach((r, i) => {
        s.set(...r.p.size);
        if (tau < 0 || !r.thrown) { if (hidden && tau < 0) { mesh.setMatrixAt(i, ZERO); return; } mesh.setMatrixAt(i, m.compose(r.at, r.q0, s)); return; }
        if (tau < r.tl) { pos.set(r.at.x + r.v.x * tau, r.at.y + r.v.y * tau - 4.9 * tau * tau, r.at.z + r.v.z * tau); q.setFromEuler(e.set(r.spin.x * tau, r.spin.y * tau, r.spin.z * tau)).premultiply(r.q0); }
        else { const k = smooth((tau - r.tl) / .2); pos.copy(r.land).lerp(r.end, k); q.setFromEuler(e.set(r.spin.x * r.tl, r.spin.y * r.tl, r.spin.z * r.tl)).premultiply(r.q0).slerp(r.lie, clamp((tau - r.tl) / .1)); }
        mesh.setMatrixAt(i, m.compose(pos, q, s));
      });
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    solid(t) { return R.filter(r => !(t >= breakAt && r.thrown) && !(hidden && t < breakAt)).map(r => ({ min: [r.at.x - r.p.size[0] / 2, r.at.y - r.p.size[1] / 2, r.at.z - r.p.size[2] / 2], max: [r.at.x + r.p.size[0] / 2, r.at.y + r.p.size[1] / 2, r.at.z + r.p.size[2] / 2] })); },
    wreck: R.filter(r => r.thrown).map(r => ({ at: r.end.toArray(), size: r.p.size })),
    events: breakAt < Infinity ? [{ t: breakAt, kind: 'break', at: hit, dir: [dx, dz], strength: energy }] : [],
  };
}
/** A fence between two points: posts every `step` m and two rails, as pieces for createBreakable. */
export function fencePieces({ from, to, ground = 0, height = 1.15, step = 1, color = 0x6e4f2e, rail = 0x86623a }) {
  const dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz), n = Math.max(1, Math.round(len / step)), yaw = Math.atan2(-dz, dx), out = [];
  for (let i = 0; i <= n; i++) out.push({ size: [.16, height, .16], at: [from[0] + dx * i / n, ground + height / 2, from[1] + dz * i / n], yaw, color });
  for (let i = 0; i < n; i++) for (const h of [.42, .86]) out.push({ size: [len / n - .02, .12, .08], at: [from[0] + dx * (i + .5) / n, ground + height * h, from[1] + dz * (i + .5) / n], yaw, color: rail });
  return out;
}
/** Barrels and crates in a stack: each a box, in rows, as pieces for createBreakable. */
export function stackPieces({ at, ground = 0, cols = 3, rows = 2, size = .7, yaw = 0, colors = [0x7a5a36, 0x6a4a2a, 0x8a6a42] }) {
  const out = [], c = Math.cos(yaw), s = Math.sin(yaw);
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols - r; i++) { const u = (i - (cols - r - 1) / 2) * (size + .04); out.push({ size: [size, size, size], at: [at[0] + u * c, ground + size / 2 + r * size, at[1] - u * s], yaw, color: colors[(i + r) % colors.length] }); }
  return out;
}
/** A board split in two: the halves of a shield as it is in the world now (pose the film at the frame it breaks first), for createBreakable({ hidden: true, radius: Infinity }). */
export function splitBoardPieces(shield, { board = null, colors = [0x734827, 0x54331a] } = {}) {
  const B = S.boardOf(shield, board); shield.updateMatrixWorld(true);
  return [-1, 1].map((sd, i) => { const c = shield.localToWorld(V(sd * B.half[0] / 2, B.face + .03, 0)); return { size: [B.half[0] - .02, B.half[1] * 2, .06], at: c.toArray(), yaw: 0, color: colors[i] }; });
}

// ------------------------------------------------------------------ the lens for a melee (the camera skill's tools: CAMERA_SHOTS.md)
/** A whip's smear in the frames of the whip only (a shot's `smear` is asked on every frame: Theater Mode draws a fast frame as five ghosts). */
export const smearWindow = (cam, from, to, o = {}) => { const sm = smearOf(cam, o); return t => (t >= from && t <= to ? sm(t) : 0); };
/** Both fighters sharp: a shot with its own lens, focused where `focus(t)` says (a look's lens opens until both men of a two-shot are soft). */
export const sharpOn = (cam, focus, fstop = 7) => (t, k) => ({ ...cam(t, k), lens: { fstop, focus: typeof focus === 'function' ? focus(t) : focus } });
const crownOf = fig => (fig.userData.crown ??= (() => { const o = new T.Object3D(); o.position.y = .66; fig.head.add(o); return o; })());
/**
 * A blow's own shot, past the attacker's weapon shoulder at the face of the man it is for (the sword-fight test's
 * `onStruck`, as a tool): struckShot({ pose, struck, attacker, where: t => the struck man's mark, times: [a frame of
 * the wind-up, a frame of the hold], keep: [x, z] (a place on the side of the fight the lens keeps: it never crosses),
 * size = .72, az = 50, height = .5, fov = 40, rate = .04, from, x = .22, fstop = 7, focus: t => Vector3 }) -> cam, with
 * cam.fits ([{ t, size, dist, short }]: what frameFor reached). The lens is found by frameFor for the struck man's size
 * in the picture with the attacker's head, hips and weapon hand inside it, goes with a man who is driven back (a key
 * for each time) and pushes in all the way.
 */
export function struckShot({ pose, struck, attacker, where, times, keep, size = .72, az = 50, height = .5, fov = 40, rate = .04, from = times[0], weapon = .4, x = .22, fstop = 7, focus = null }) {
  const sideOf = t => { const m = where(t), rx = Math.cos(m.yaw), rz = -Math.sin(m.yaw); return Math.sign((keep[0] - m.x) * rx + (keep[1] - m.z) * rz) || 1; };
  const keys = times.map(t => ({ t, size, side: az * sideOf(t), x: -x * sideOf(t), height, fov, also: [crownOf(attacker), attacker.hips, attacker['hand' + handOf(attacker)]], weapon }));
  const shot = framedShot({ pose, subject: struck, keys }), pushed = pushIn(shot, { from, rate });
  const mid = t => { pose(t); return struck.head.getWorldPosition(V()).lerp(attacker.head.getWorldPosition(V()), .5); };
  const cam = sharpOn(pushed, focus ?? mid, fstop);
  cam.fits = shot.keys.map(k => ({ t: +k.of.toFixed(2), size: +k.c.fit.size.toFixed(2), dist: +k.c.fit.dist.toFixed(1), short: k.c.fit.short }));
  return cam;
}
/**
 * A whip from one fight to the next: whipTo(cam, { at, frames = 6, from: the camera it leaves (a { pos, look, fov } or
 * () => one, solved at the cut's own time) }) -> { cam, smear } for a shot { at, cam, smear }: the smear is windowed to
 * the whip (FR 10:07.17, 10:07.67, 10:08.80: 4-5 frames; PI: 8-11).
 */
export function whipTo(cam, { at, frames = 6, from, hold = 1, fps = FPS } = {}) {
  const c = whipIn(cam, { at, frames, hold, fps, from: typeof from === 'function' ? from : () => from });
  return { cam: c, smear: smearWindow(c, at, at + (frames + 2) / fps) };
}

// ------------------------------------------------------------------ the check
/**
 * What a viewer would name in a fight of many. auditMelee({ render, melee, backdrop, relays, fighters, from, to, fps,
 * limits }) -> findings [{ kind, who, at, name, value, limit, why }].
 *   render(t)  poses the film for time t. melee: createMelee's (its blows, contacts, downs). backdrop: createBackdrop's.
 *   relays: relay()'s steps.
 * Inherited from cineSwordFight.auditBlows for every declared blow: no-contact, through-guard, early-answer, bent-arm,
 * loose-blade (swords), slow-strike, jump, no-wind, off-plane (swords), no-answer. And of its own:
 *   no-contact (axe, hand)   an axe's edge (a shoving hand) over 5 cm short of what it is for on its contact frame
 *   through-guard (axe) its edge over 5 cm past the face of the board it is stopped by
 *   poke         an axe that arrives haft first: the haft within 20 degrees of the striking arm's line and the haft
 *                itself over 2 cm inside what it strikes
 *   back-first   an axe whose edge trails the head's travel on the frame it lands (edge . travel under 0.2): the axe
 *                is the wrong way round in the hand (the user, 2026-11-27)
 *   waiting      a fight with over 54 frames (1.8 s) between two contacts while both men are on their feet
 *   idle         a fighter inside a fight (from half a second before the first contact he is in to half a second
 *                after the last, not down) whose hands, head and hips are all under 0.4 cm a frame for over 15 frames
 *   same-pose    two background pairs that play the same loop within 4 frames of each other at the same time
 *   overlap      two fighters whose middles are under 0.5 m apart (and not in a bash or a shove with each other then)
 *   risen        a man who was thrown down and is on his feet in a later frame (nobody who falls gets up: FR 9:30-11:00)
 *   dead-relay   a relay whose next fight has no contact within 15 frames of the cut, or whose fighters' hands have
 *                moved under 0.25 m in the 6 frames after it
 *   handover     createMelee's problems (a man handed on while he is not free, or to a mark he is not on)
 */
export function auditMelee({ render, melee = null, backdrop = null, relays = [], fighters = null, from = null, to = null, fps = FPS, limits = {}, blowLimits = {}, step = 2 } = {}) {
  const L = { ...MELEE_LIMITS, ...limits }, found = [], Fr = 1 / fps, P = () => new T.Vector3();
  const note = (kind, who, at, name, value, limit, why) => found.push({ kind, who: who?.name ?? String(who ?? ''), at: at === null || at === undefined ? null : +(+at).toFixed(3), name: name ?? null, value: typeof value === 'number' ? +value.toFixed(3) : value, limit, why });
  const figs = fighters ?? melee?.fighters ?? [], blows = melee?.blows ?? [];
  // ---- every declared blow, by the sword fight's own audit; an axe by its head
  // (one blow at a time, the film posed on its contact frame first: auditBlows asks whether the struck man's board is shown before it poses anything, and a board that
  //  an earlier blow has broken is otherwise taken for a guard)
  for (const b of blows.filter(b => !b.axe && b.tool !== 'hand')) { render(b.at); for (const f of S.auditBlows({ render, blows: [b], limits: blowLimits, fps })) found.push(f); }
  const AXE_DROP = new Set(['loose-blade', 'no-contact', 'through-guard', 'off-plane', 'bent-arm']);
  const axes = blows.filter(b => b.axe);
  for (const b of axes) { render(b.at); for (const f of S.auditBlows({ render, blows: [b], limits: blowLimits, fps })) if (!AXE_DROP.has(f.kind)) found.push(f); }
  for (const b of axes) {
    const w = b.by.props.weapon, mid = () => w.localToWorld(P().set(...w.userData.edgeLine[1]));
    render(b.at - Fr); b.by.updateMatrixWorld(true); const p0 = mid();
    render(b.at); b.by.updateMatrixWorld(true); b.to.updateMatrixWorld(true); const p1 = mid(), c = headContact(b.by, b.to, { on: b.on === 'board' ? 'board' : 'body' }), way = p1.clone().sub(p0);
    { const e = P().set(...(w.userData.edgeDir ?? [0, 0, 1])).transformDirection(w.matrixWorld), sp = way.length(), lead = sp > .02 ? e.dot(way.clone().normalize()) : 1; // (which way round the head is: the edge leads its travel)
      if (lead < L.lead) note('back-first', b.by, b.at, b.name, lead, `${L.lead}`, `${b.name}: the axe's edge trails the head's travel on the frame it lands (edge . travel ${lead.toFixed(2)}): the back of the head arrives first, the axe is the wrong way round in the hand`); }
    if (!b.unfelt && -c.depth > L.touch) note('no-contact', b.by, b.at, b.name, -c.depth, `${L.touch} m`, `${b.name}: the axe's edge is ${(-c.depth * 100).toFixed(0)} cm short of ${b.on === 'board' ? 'the board' : b.to.name} on its contact frame: a blow in the air`);
    if (b.on === 'board' && c.over && c.depth > L.touch && c.depth < .6) note('through-guard', b.by, b.at, b.name, c.depth, `${L.touch} m`, `${b.name}: the axe's edge is ${(c.depth * 100).toFixed(0)} cm past the face of the board: through it, not on it`);
    if (!b.unfelt) { // (an axe swung like a sword: its haft on the arm's line and in the man)
      const side = handOf(b.by), arm = A.armOf(b.by, side), fore = arm.fist.clone().sub(arm.shoulder).normalize(), line = fore.angleTo(c.haft) * 180 / PI;
      const len = w.userData.length ?? b.by.props.tip.position.y; let dTop = -Infinity; for (let u = .3; u <= .801; u += .1) dTop = Math.max(dTop, pointDepth(b.to, w.localToWorld(P().set(0, u * len, 0)), b.on === 'board' ? 'board' : 'body')); // (the haft itself, from 30% of its length to its top)
      if (line < L.poke && dTop > .02) note('poke', b.by, b.at, b.name, line, `${L.poke} degrees`, `${b.name}: the haft is on the arm's line (${line.toFixed(0)} degrees off it) and the haft itself is ${(dTop * 100).toFixed(0)} cm in ${b.on === 'board' ? 'the board' : b.to.name}: the axe arrives haft first, a poke`); }
    const m = A.armOf(b.by, handOf(b.by)); if (m.elbow > L.elbow) note('bent-arm', b.by, b.at, b.name, m.elbow, `${L.elbow} degrees`, `the axe lands on an elbow bent ${m.elbow.toFixed(0)} degrees (the references: 0-15)`);
  }
  for (const b of blows.filter(b => b.tool === 'hand' && !b.unfelt)) { render(b.at); b.by.updateMatrixWorld(true); b.to.updateMatrixWorld(true); const c = handContact(b.by, b.to, handOf(b.by) === 'L' ? 'R' : 'L'); if (-c.depth > L.touch) note('no-contact', b.by, b.at, b.name, -c.depth, `${L.touch} m`, `${b.name}: the hand is ${(-c.depth * 100).toFixed(0)} cm short of ${b.to.name}`); }
  for (const p of melee?.problems ?? []) note('handover', '', null, null, null, null, p);
  // ---- a fight in which nothing happens: two contacts over 1.8 s apart while both are on their feet
  for (const pr of melee?.pairs ?? []) for (let i = 1; i < pr.contacts.length; i++) { const a = pr.contacts[i - 1], b = pr.contacts[i], gap = Math.round((b.t - a.t) * fps); if (gap > L.wait && a.take !== 'down') note('waiting', pr.name, a.t, null, gap, `${L.wait} frames`, `${pr.name}: ${gap} frames (${(gap / fps).toFixed(1)} s) between two contacts, from ${a.t.toFixed(2)} s: the two wait for each other`); }
  // ---- frame by frame: idle, overlap, risen
  const t0 = from ?? Math.min(...(melee?.pairs ?? []).map(p => p.t0), Infinity), t1 = to ?? Math.max(...(melee?.pairs ?? []).map(p => p.to), -Infinity);
  if (figs.length && Number.isFinite(t0) && Number.isFinite(t1)) {
    const last = new Map(), run = new Map(), said = new Set();
    const span = new Map(figs.map(f => { const cs = (melee?.contacts ?? []).filter(c => c.byFig === f || c.toFig === f); return [f, cs.length ? [cs[0].t - .5, cs.at(-1).t + .5] : null]; }));
    for (let t = t0; t <= t1 + 1e-9; t += Fr) {
      render(t);
      const shown = figs.filter(f => f.visible !== false); for (const f of shown) f.updateMatrixWorld(true);
      for (const f of shown) {
        const st = melee ? melee.state(f, t) : 'standing', sp = span.get(f);
        if (st === 'down') {
          const d = melee.downs.find(d => d.who === f);
          if (!said.has(f) && d && t > d.t + .8) { const up = f.head.getWorldPosition(P()).y - f.position.y, H = heightOf(f); if (up > .55 * H) { said.add(f); note('risen', f, t, null, up, 'down for good', `${f.name} was thrown down at ${d.t.toFixed(2)} s and his head is ${up.toFixed(2)} m up at ${t.toFixed(2)} s: nobody who falls gets up`); } }
          last.delete(f); run.set(f, 0); continue;
        }
        const now = [f.handL, f.handR, f.head, f.hips].map(o => o.getWorldPosition(P())), was = last.get(f); last.set(f, now);
        if (!was || !sp || t < sp[0] || t > sp[1] || st === 'running') { run.set(f, 0); continue; }
        const moved = Math.max(...now.map((p, i) => p.distanceTo(was[i]))), n = moved < .004 ? (run.get(f) ?? 0) + 1 : 0; run.set(f, n);
        if (n === L.idle + 1) note('idle', f, t, null, n, `${L.idle} frames`, `${f.name} is still (hands, head and hips under 0.4 cm a frame) for over ${L.idle} frames inside a fight`);
      }
      if (Math.round((t - t0) * fps) % step === 0) {
        const bg = backdrop ? backdrop.figures(t) : [], pts = [...shown.map(f => { const h = f.hips.getWorldPosition(P()); return { x: h.x, z: h.z, fig: f, name: f.name, down: melee?.state(f, t) === 'down' }; }), ...bg.map(g => ({ x: g.x, z: g.z, name: `background pair ${g.slot + 1} (${g.who})`, slot: g.slot, down: g.down }))];
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j]; if (a.down || b.down || (a.slot !== undefined && a.slot === b.slot)) continue;
          const d = Math.hypot(a.x - b.x, a.z - b.z); if (d >= L.apart) continue;
          const busy = a.fig && b.fig && (melee?.contacts ?? []).some(c => ((c.byFig === a.fig && c.toFig === b.fig) || (c.byFig === b.fig && c.toFig === a.fig)) && Math.abs(c.t - t) < .4 && (c.tool === 'board' || c.tool === 'hand'));
          const key = `${a.name}|${b.name}`; if (busy || said.has(key)) continue; said.add(key);
          note('overlap', a.name, t, null, d, `${L.apart} m`, `${a.name} and ${b.name} are ${(d * 100).toFixed(0)} cm apart at ${t.toFixed(2)} s: one is inside the other`);
        }
      }
    }
  }
  // ---- two background pairs in one pose
  if (backdrop) {
    const said = new Set(), a0 = from ?? 0, a1 = to ?? a0 + 10;
    for (let t = a0; t <= a1; t += 5 * Fr) for (let i = 0; i < backdrop.slots.length; i++) for (let j = i + 1; j < backdrop.slots.length; j++) {
      const s = backdrop.slots[i], u = backdrop.slots[j]; if (s.bake !== u.bake || !backdrop.active(s, t) || !backdrop.active(u, t) || said.has(i + '|' + j)) continue;
      const n = s.bake.n, d = Math.abs(backdrop.frameOf(s, t) - backdrop.frameOf(u, t)), gap = s.bake.loop ? Math.min(d, n - d) : d;
      if (gap < L.samePose) { said.add(i + '|' + j); note('same-pose', `background pairs ${i + 1} and ${j + 1}`, t, null, gap, `${L.samePose} frames`, `background pairs ${i + 1} and ${j + 1} play the same exchange ${gap} frame${gap === 1 ? '' : 's'} apart at ${t.toFixed(2)} s: two fights in one pose`); }
    }
  }
  // ---- relays
  for (const r of relays) {
    if (r.until === null || r.until > L.relayIn + (r.by === 'whip' ? (r.frames ?? 8) : 0)) note('dead-relay', r.to, r.at, r.by, r.until, `${L.relayIn} frames`, `the relay at ${r.at.toFixed(2)} s (${r.by}) goes to ${r.to}, whose next contact is ${r.until === null ? 'never' : r.until + ' frames later'}: the next shot does not start on action`);
    else if (render && melee) { const B = melee.pair(r.to), fs = [B.a, B.b], hands = f => [f.handL.getWorldPosition(P()), f.handR.getWorldPosition(P())]; let far = 0, was = null;
      for (let n = 0; n <= 6; n++) { render(r.at + n * Fr); const now = fs.flatMap(f => { f.updateMatrixWorld(true); return hands(f); }); if (was) far = Math.max(far, ...now.map((p, i) => p.distanceTo(was[i]))); else was = now; }
      if (far < L.relayMove) note('dead-relay', r.to, r.at, r.by, far, `${L.relayMove} m`, `the relay at ${r.at.toFixed(2)} s goes to ${r.to}, whose fastest hand travels ${(far * 100).toFixed(0)} cm in the next 6 frames: it does not start on action`); }
  }
  return found;
}

// ------------------------------------------------------------------ the smear, without posing the whole fight again
/** The edge of what a fighter strikes with, in the world: [near, far] (a blade from 22% of its length to its point; an axe: the two ends of its edge). */
export function edgeOf(fig) {
  const w = fig.props.weapon;
  if (w.userData.axe) return [w.localToWorld(V(...w.userData.edgeLine[0])), w.localToWorld(V(...w.userData.edgeLine.at(-1)))];
  const len = fig.props.tip.position.y; return [w.localToWorld(V(0, len * .22, 0)), w.localToWorld(V(0, len, 0))];
}
/**
 * For cineSwordFight.createSweep: who is in a strike at t, and where his edge was in the last `frames` frames, `sub`
 * to a frame: sweepSamples(melee, t, { frames = 2, sub = 4 }) -> [{ fig, blow, samples: [[near, far], ...] }] (oldest
 * first; add edgeOf(fig) once the frame itself is posed). Only the man who strikes is posed again, and only inside
 * his strike: the sword-fight test posed its whole fight eight more times a frame for each blade.
 */
export function sweepSamples(melee, t, { frames = 2, sub = 4, fps = FPS } = {}) {
  const out = [];
  for (const b of melee.blows) {
    if (b.kind === 'bash' || b.tool === 'hand' || !(t > b.at - 3.5 / fps && t < b.at + ((b.kind === 'cut' && !b.stopped) ? 4.5 : 1.5) / fps) || out.some(o => o.fig === b.by) || b.by.visible === false) continue;
    const pr = melee.owner(b.by, t), samples = []; if (!pr) continue;
    for (let i = frames * sub; i >= 1; i--) { pr.draw(t - i / (fps * sub), [b.by]); b.by.updateMatrixWorld(true); samples.push(edgeOf(b.by)); }
    out.push({ fig: b.by, blow: b, samples });
  }
  return out;
}
