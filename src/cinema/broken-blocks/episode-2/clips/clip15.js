import '../../../cineCanvas.js';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createDirector } from '../../../claudeDirector.js';
import { wavBase64 } from '../../../claudeSound.js';
import { compactCast, compactPilot } from '../../../cineCompact.js';
import { pushIn, truck, frameFor, shotKind } from '../../../cineShots.js';
import { impactCam } from '../../../cineCamera.js';
import { faceScript } from '../../../cineFaceAct.js';
import { EXPRESSIONS } from '../../../claudeFace.js';
import { createLookRig } from '../../../cineLook.js';
import * as A from '../../../cineActing.js';
import * as G from '../../../cineGesture.js';
import * as R from '../../../cineRide.js';
import * as DR from '../../../cineDrum.js';
import * as SF from '../../../cineSwordFight.js';
import * as AB from '../../../cineArmyBattle.js';
import * as Camera from '../../../cineCrowdShots.js';
// (round 01 used the army-rush test's joust cut here; B-27: the horse-riding test's, copied below)
import { lensCull } from '../../../cineCrowd.js';
import { laidFall, laidBack, restOn, lyingBy, lowestBody } from './rest.js';
import { copyLife, bodyLife, standHorse } from './life.js';   // (B-42, the scout's FROZEN: no copy stands as a statue, nor a drummer at rest)   // (B-38, the scout's SUNK: a fallen body rests on its ground, BODY_ACTING's `grounded` and `lain`)   // (B-27, the vanish sweep: draws cut only from what is not in the frame)
import { travelCam } from '../../../cineShots.js';
import { route } from '../../../cineGait.js';
import { makeWarArrow } from '../../../cineArchery.js';
import * as AR from '../../../cineArchery.js';
import { createModelArmy } from '../../../cineArmy.js';
import { createSurfacedArmy } from '../../../cineFigureSurface.js';
import { poseFigure } from '../../../ironFigure.js';
import { BLOCKS } from '../../../../blocks.js';
import * as Cb from '../../../brokenCastGemini4.js';
import { CAST, buildEntry } from '../castIndex.js';
import * as EC from '../cast.js';
import * as K from './common.js';
import { mixClip } from './sound.js';
import * as B from './clip12/battle.js';
import { makeSets, shadeFloor, F, SUN, LIGHT_DAWN } from './clip12/sets.js';
import { E, END, FPS, FRAMES, LINES, S as SH, SHOTS, BT0, QI_STRIKES, QI_TIRED, LORD_STRIKES, LU_STRIKES, ANSWER, shotAt } from './clip15/timeline.js';
import { MIX, makeSound } from './clip15/sound.js';

export { END, E, FPS, FRAMES, LINES, MIX };
export const S_ = SH;

// Clip 15 of "The Age of Broken Blocks", episode 2 (III.5, the third drum and the countercharge), of the re-made Battle of Longspoon (NOTES B-06, B-09, B-10; the full order, 2026-12-12). Plan: clip15/ANNOTATED_STORY.md.
// The battle is one battle for clips 12-16 (clip12/battle.js, played once by cineArmyBattle, imported and never changed); this clip is its seconds 70 to 96. Every copy is where the record has him at the battle
// time his shot shows (timeline.js BT0); a man of the record drawn as a full figure is that figure in every shot (KIT_IDS, B-27: nobody vanishes or pops in).
// Skills: drumming (cineDrum: S11 the spent third drum, S13 the cloth torn off and the mallet taken, S14 the great blows with the lens shaken, S15 the row's answer; one list of strikes a drum for picture and
// sound); army-rush-battle (the record, copyPose, instanced copies of the cast's own figures); crowd-shots (fewSharp, turningWide, overTheMass); horse-riding (createMount, ridePath with a rear, the standing
// horses' life); body-acting (leap, collapse through sword-fight's goDown, runStyle on cineGait routes, the kit's hunch); sword-fight (swordKit, standCut: the one cut, stood for its own two bodies);
// arm-gestures (cineGesture: Haldor's golden sword waved, the only arm move of his the story names; pickUp for the mallet); facial-acting (faceScript); camera-shots (pushIn, truck, impactCam).
// Hand-made (clips/INVENTIONS.md I15-1..): a battle clock a shot, the copies' leap over the mounds, the banner's fall, the far drums' cloths, the bogged horses' floundering, the lens put where the record leaves room.
const sets = await makeSets({ merge: false });                  // (the drums are beaten and the cloths come off: they are live things here)
const { stage, scene, at, groundAt, OX, OZ } = sets;
const { PI, sin, cos, min, max, floor, hypot, atan2, abs, round } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const P = (x, y, z) => V(...at(x, y, z));
const WEST = PI / 2, EAST = -PI / 2, F_ = 1 / FPS, WX = x => x + OX, WZ = z => z + OZ;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sm = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const hsh = (i, a) => { const s = sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return s - floor(s); };
const bump = (t, t0, len) => { const u = (t - t0) / len; return u <= 0 || u >= 1 ? 0 : sin(PI * u); };
const yawTo = (dx, dz) => atan2(-dx, -dz);                       // (a figure's forward is (-sin yaw, -cos yaw))
const unit = (dx, dz) => { const l = hypot(dx, dz) || 1; return [dx / l, dz / l]; };
const btOf = (t, name = shotAt(t).name) => BT0[name] + (t - SH[name]);

// ================================================================== the battle (clip12/battle.js), and where the record leaves room for a lens and for the few who are full figures
const battle = B.makeBattle({ to: 97 });
const MEN = battle.men.filter(m => !B.LEADERS.includes(m.unit)), LEADM = battle.men.filter(m => B.LEADERS.includes(m.unit)), downOf = new Map(battle.downs.map(d => [d.id, d]));
const alive = (m, s) => !(downOf.get(m.id)?.t <= s), whereOf = (m, s) => battle.where(m.idx, s);
/** How clear a spot (the battle's own metres) is of every man and horse over [s0, s1]: metres to the nearest body (< 0: someone is on it). `above`: a lens over the heads minds only the horses. */
const clearOf = (pt, s0, s1, { skip = [], above = false, alive: al = false } = {}) => { let worst = 9;
  for (let s = s0; s <= s1 + 1e-6; s += .2) { const [x, z] = typeof pt === 'function' ? pt(s) : pt;
    for (const m of MEN) { if (skip.includes(m.id)) continue;
      if (m.kind === 'horse') { const h = battle.horseOf(m.idx, s); worst = min(worst, hypot(h.x - x, h.z - z) - 1.5); if (h.ridden || above) continue; } else if (above) continue;
      const w = whereOf(m, s); worst = min(worst, hypot(w.x - x, w.z - z) - (al && !alive(m, s) ? .3 : .8)); } }
  return worst; };
/** clearOf's worst moment: { v, s, id } (for the logs) */
const worstAt = (pt, s0, s1, skip = []) => { let w = { v: 9 }; for (let s = s0; s <= s1 + 1e-6; s += .1) { const [x, z] = pt(s); for (const m of MEN) { if (skip.includes(m.id)) continue; const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null, q = h ?? whereOf(m, s), d = hypot(q.x - x, q.z - z) - (h ? 1.5 : .8); if (d < w.v) w = { v: +d.toFixed(2), s: +s.toFixed(1), id: m.id }; } } return w; };
/** B-27 (the lead, 23:10): the room the record leaves a lens and its line of sight through shot n. camAt(t) -> { pos: [x, y, z], look: [x, y, z] } (the world); the lens minds 0.75 m round a man and 1.5 m round
 *  a horse (up to 3.6 m up), its line to the look point (at a quarter, a half, three quarters) 0.45 m round a man under 2.4 m and 1.0 m round a horse under 3.0 m; `own`: the shot's own people */
const arr3 = v => [v.x, v.y, v.z];
const sightRoom = (n, camAt, own = [], step = .1, ks = [.25, .5, .75]) => { let w = 9, who = ''; for (let t = SH[n] + .02; t < SH[n] + lenOf(n) - .01; t += step) { const c = camAt(t); if (!c) continue; const s = btOf(t, n), [px, py, pz] = c.pos, [lx, ly, lz] = c.look;
    for (const m of MEN) { if (own.includes(m.id)) continue; const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null, q = h ?? whereOf(m, s), qx = q.x + OX, qz = q.z + OZ;
      if (py - F < 3.6) { const d = hypot(qx - px, qz - pz) - (h ? 1.5 : .75); if (d < w) { w = d; who = `${m.id}@${t.toFixed(2)}`; } }
      for (const k of ks) { const y = py + (ly - py) * k - F; if (y > (h ? 3.0 : 2.4)) continue; const d = hypot(qx - px - (lx - px) * k, qz - pz - (lz - pz) * k) - (h ? 1.0 : .45); if (d < w) { w = d; who = `${m.id}@${t.toFixed(2)} (line)`; } } } }
  return { w, who }; };
/** B-27 (the lead, 23:30): what a lens sees close. bodiesAt(s): every man and horse of the record (and the four who lead, once they ride it) in the world, but the shot's own; framesOf: those every
 *  0.1 s of a shot. viewRoom(T, camAt): a body in the frame (its top, 1.95 m a man and 2.9 m a horse and rider, over the frame's foot, within its width) must stand rMan (2.6 m) or rHorse (4 m) from
 *  the lens, every body 0.75 m (1.5 m) from the lens itself, and the line to the look point (ks) pass 0.45 m (1.0 m) from one whose top is over it. Below 0, the lens sees a body too close */
const bodiesAt = (s, own = [], c = null, R = 30) => { const L = []; for (const m of MEN) { if (own.includes(m.id) || B.FIXED.includes(m.unit)) continue; const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null, q = h ?? whereOf(m, s), x = WX(q.x), z = WZ(q.z); if (c && hypot(x - c[0], z - c[1]) > R) continue; L.push([x, z, !!h, m.id]); }
  for (const m of LEADM) { if (s < (m.unit === 'haldor' || m.unit === 'bors' ? 88 : B.PT.toHorse)) continue; const q = m.kind === 'horse' ? battle.horseOf(m.idx, s) : whereOf(m, s); L.push([WX(q.x), WZ(q.z), true, m.id]); } return L; };
const framesOf = (t0, t1, sAt, own, c, R) => { const T = []; for (let t = t0 + .02; t < t1 - .01; t += .1) T.push({ t, L: bodiesAt(sAt(t), own, c, R) }); return T; };
const viewRoom = (T, camAt, { ks = [.25, .5, .75], rMan = 2.6, rHorse = 4, rLine = 1 } = {}) => { let w = 9, who = ''; const A = v => v.x !== undefined ? [v.x, v.y, v.z] : v;
  for (const { t, L } of T) { const c = camAt(t); if (!c) continue; const [px, py, pz] = A(c.pos), [lx, ly, lz] = A(c.look), fx = lx - px, fz = lz - pz, fh = hypot(fx, fz) || 1, ux = fx / fh, uz = fz / fh, pitch = Math.atan2(ly - py, fh), vh = (c.fov ?? 40) * PI / 360, th = Math.tan(vh) * 16 / 9;
    for (const [x, z, h, id] of L) { const dx = x - px, dz = z - pz, d = hypot(dx, dz), al = dx * ux + dz * uz, la = abs(-dx * uz + dz * ux), top = F + (h ? 2.9 : 1.95), rr = h ? 1.5 : .75;
      if (d - rr < w) { w = d - rr; who = `${id}@${t.toFixed(2)} (at the lens)`; }
      if (al > .2 && la - rr < al * th && Math.atan2(top - py, al) > pitch - vh) { const v = d - (h ? rHorse : rMan); if (v < w) { w = v; who = `${id}@${t.toFixed(2)} (in the frame, ${d.toFixed(1)} m)`; } }
      for (const k of ks) { if (py + (ly - py) * k > top) continue; const v = hypot(x - px - fx * k, z - pz - fz * k) - (h ? rLine : .45); if (v < w) { w = v; who = `${id}@${t.toFixed(2)} (line)`; } } } }
  return { w, who }; };
const pick = (name, cands, s0, s1, o = {}) => { let best = null; for (const c of cands) { const v = clearOf(c.pt, s0, s1, { ...o, skip: c.skip ?? o.skip ?? [] }); if (!best || v > best.v) best = { c, v }; if (v > .7) break; } if (!best) throw new Error(`clip15 lens ${name}: no candidate`); console.info(`clip15 lens ${name}: clear by ${best.v.toFixed(2)} m`); return best.c; };
const QF = MEN.filter(m => m.side === 'qi' && m.kind !== 'horse' && !B.isBearer(m.id));
const near2 = (m, pool, s) => { const a = whereOf(m, s); return pool.filter(o => o !== m).map(o => { const w = whereOf(o, s); return { o, d: hypot(w.x - a.x, w.z - a.z) }; }).sort((p, q) => p.d - q.d).slice(0, 2); };
const mid = (ms, s) => { const c = [0, 0]; for (const m of ms) { const w = whereOf(m, s); c[0] += w.x / ms.length; c[1] += w.z / ms.length; } return c; };
// (three full figures need 0.95 m between any two the whole shot: the two nearest the seed that keep 1.0 m from it and from each other, within 3.2 m)
const spacedTwo = (seed, pool, a, b) => { const ts = [a, (a + b) / 2, b], ok = (p, q) => ts.every(s => { const u = whereOf(p, s), w = whereOf(q, s); return hypot(u.x - w.x, u.z - w.z) >= 1.0; }), u0 = whereOf(seed, a), got = [];
  for (const c of pool.filter(o => o !== seed).map(o => { const w = whereOf(o, a); return { o, d: hypot(w.x - u0.x, w.z - u0.z) }; }).filter(c => c.d <= 3.2).sort((p, q) => p.d - q.d)) { if (ok(seed, c.o) && got.every(g => ok(g, c.o))) got.push(c.o); if (got.length === 2) return got; } return null; };
// ---- B-27 (the user, 2026-12-14: "the soldiers are too close to each other and they move through each other"): the three of Qi's who stand gasping are three of this clip's own, not men of the record. They
//  stand on a flat spot of the south band that the record leaves clear: each mark 1.6 m and more from every man of the record and 2.3 m from every horse from the battle's 70 to its 97, the three 2.4-3.4 m apart
//  (about 1.8 m between their bodies), and nobody of the record is hidden for them
const GOFF = [[.7, -1.6], [-1.0, .1], [.8, 1.75]];
const GSPOT = (() => { const near = MEN.filter(m => { for (let s = 70; s <= 97; s += 1) { const w = m.kind === 'horse' ? battle.horseOf(m.idx, s) : whereOf(m, s); if (w.x > -6 && w.x < 36 && w.z < -15) return true; } return false; });
  const clr = p => { let worst = 9; for (let s = 70; s <= 97; s += .25) for (const m of near) { if (m.kind === 'horse') { const h = battle.horseOf(m.idx, s); worst = min(worst, hypot(h.x - p[0], h.z - p[1]) - 2.3); if (h.ridden) continue; } const w = whereOf(m, s); worst = min(worst, hypot(w.x - p[0], w.z - p[1]) - 1.6); } return worst; };
  // (and the gasp lens's line to them, 6.2 m out along [-7.2, 0.72], clear of everyone through the shot: nobody is hidden from a lens, so the lens stands where nobody comes)
  const LD = unit(-7.2, .72), lensC = c => { let worst = 9; for (let s = 70.2; s <= 74; s += .2) for (const m of near) { const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null, w = h ?? whereOf(m, s), r = h ? 1.3 : .5;
    for (const k of [.4, .6, .8, 1, 1.15]) worst = min(worst, hypot(w.x - c[0] - LD[0] * 6.2 * k, w.z - c[1] - LD[1] * 6.2 * k) - r); }
    for (const k of [.3, .45, .6, .75, .9, 1, 1.15]) for (const sd of [-.7, 0, .7]) if (groundAt(c[0] + LD[0] * 6.2 * k - LD[1] * sd, c[1] + LD[1] * 6.2 * k + LD[0] * sd) > F + .5) return -9;   // (a block of the set on the line)
    return worst; };
  let best = null;
  for (let x = 4; x <= 24; x += 2) for (let z = -26; z >= -32; z -= 1.5) { const ms = GOFF.map(([dx, dz]) => [x + dx, z + dz]); if (ms.some(([a, b]) => abs(groundAt(a, b) - F) > .05)) continue; const v = min(...ms.map(clr)), lv = lensC([x, z]), sc = min(v, lv - .3); if (!best || sc > best.sc) best = { c: [x, z], ms, v, lv, sc }; }
  if (!best) throw new Error('clip15: no flat clear spot for the gasping three');
  console.info(`clip15 B-27 gasp spot (${best.c}): clear by ${best.v.toFixed(2)} m beyond 1.6 m of every man and 2.3 m of every horse (70-97), the lens's line by ${best.lv.toFixed(2)} m, of ${near.length} near`); return best; })();
// ---- the three who run at the lens when Qi breaks: three of one knot of the rout, with the fewest men ahead of them
const RUN = (() => { const s = BT0.run3 + .7, pool = QF.filter(m => alive(m, 97) && battle.state(m.idx, s).speed > 4.5); let best = null;
  for (const seed of pool) { const nb = near2(seed, pool, s); if (nb.length < 2 || nb[0].d < .9) continue; const trio = [seed, nb[0].o, nb[1].o], c = mid(trio, s);
    const ahead = MEN.filter(m => { if (trio.includes(m)) return false; const w = whereOf(m, s); return w.x > c[0] + .8 && w.x < c[0] + 10 && abs(w.z - c[1]) < 2.4; }).length, v = nb[1].d + 1.2 * ahead;
    if (!best || v < best.v) best = { trio, c, v }; }
  console.info(`clip15 run3: ${best.trio.map(m => m.id)} score ${best.v.toFixed(2)}`); return best; })();
// ---- the one cut: a bearer of Qi's whom the record has cut down, and the man who does it
// (round 01, ARMY_RUSH S21 "the cut from the saddle", the story's "one rider's cut from the saddle takes a banner's bearer": the record's own blade from a Luvale saddle on a bearer, the first after 85 s
//  (luC4:1 on qiSo0:19 at 86.23); round 03's was a footman's kick staged as a cut)
const CUT = (() => { const b = battle.blows.filter(b => b.mounted && b.on === 'body' && battle.men[b.by]?.side === 'lu' && B.isBearer(battle.men[b.to].id) && b.t > 85 && b.t < 92).sort((p, q) => p.t - q.t)[0];
  if (!b) throw new Error('clip15: the record has no blade from a Luvale saddle on a bearer');
  const victim = battle.men[b.to], killer = battle.men[b.by], w = whereOf(victim, b.t), k = battle.horseOf(b.by, b.t - .05), d = downOf.get(victim.id) ?? { t: b.t, id: victim.id };
  BT0.cut = b.t - (E.CUTAT - SH.cut);                           // (the shot's battle clock is set so that the blow falls on the frame the record has it)
  BT0.thru = BT0.cut - (SH.cut - SH.thru);                       // (and thru, S7 on the same rider, runs straight into it: one ride, cut on action)
  console.info(`clip15 cut: ${victim.id} by ${killer.id} from the saddle at ${b.t.toFixed(2)}`); return { b, d, victim, killer, v: [w.x, w.z], line: unit(w.x - k.x, w.z - k.z), bearer: true }; })();
const RELEASES = new Map(); for (const a of battle.arrows) { if (!RELEASES.has(a.by)) RELEASES.set(a.by, []); RELEASES.get(a.by).push(a.t0); }
const drawOf = (id, bt) => { const ts = RELEASES.get(id); if (!ts) return 0; let d = 0; for (const t0 of ts) { const u = bt - t0; if (u < -1.3 || u > .4) continue; d = max(d, u < 0 ? sm(-1.3, -.45, u) : 1 - sm(0, .1, u)); } return d; };
// B-27 (VANISH.md): nobody of the record is hidden for a shot. A man of the record whom this clip draws as a full figure is that figure in every shot from the battle's 70 to its 97, and his copy is never drawn
const KIT_IDS = new Set([CUT.victim.id, CUT.killer.id]);

// ================================================================== the cast
const copy = async (id, make, name) => { const entry = { ...CAST.find(e => e.id === id), make }; const { figure } = await buildEntry(entry); figure.name = name; return figure; };
const [haldor, bors, lucian, corin] = await Promise.all([K.makeFigure('haldorArmour', { name: 'haldor' }), K.makeFigure('bors', { name: 'bors' }), K.makeFigure('lucian', { name: 'lucian' }), K.makeFigure('corin', { name: 'corin' })]);
// Haldor's golden sword and Bors's sword and board are carried exactly as clip 12 carries them (the same two riders in the same battle; NOTES B-10): the cast's own golden sword stood blade up in his fist
// (hold 'upright'), its point canted a little out from the helmet, its broad face to the front, its gold kept in the shade (sets.js shadeFloor); Bors's board hung before his belly from the rein fist.
{ let o = haldor.props.sword; if (!o) throw new Error('clip 15: the cast gave Haldor no sword'); while (o.parent && o.parent !== haldor.handR) o = o.parent; o.userData.hold = 'upright'; shadeFloor(o);
  haldor.userData.carry = { ...(haldor.userData.carry ?? {}), cant: .16 }; bors.userData.carry = { ...(bors.userData.carry ?? {}), cant: .16 }; }
for (const f of [haldor, bors]) { let o = f.props.sword, big = null; while (o.parent && o.parent !== f.handR) o = o.parent; o.updateWorldMatrix(true, true);
  o.traverse(c => { if (c.isMesh && (!big || c.geometry.attributes.position.count > big.geometry.attributes.position.count)) big = c; }); big.geometry.computeBoundingBox();
  const sz = big.geometry.boundingBox.getSize(new T.Vector3()), n = sz.x <= sz.y && sz.x <= sz.z ? new T.Vector3(1, 0, 0) : sz.z <= sz.y ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
  n.transformDirection(new T.Matrix4().copy(o.matrixWorld).invert().multiply(big.matrixWorld)); if (Math.hypot(n.x, n.z) > .3) o.userData.edgeDir = [n.x, 0, n.z]; }
{ let o = bors.props.sword; while (o && o.parent && o.parent !== bors.handR) o = o.parent; if (o) o.visible = false; }   // (round 08, the lead's leftovers (Gemini M-07): Bors's sword put up and both his fists on the reins (seatBo 'reins'); the story: "nobody raises a fist or a sword but Haldor", Bors's arms at rest or on the reins)
const boardOff = (() => { let n = null; const v = new T.Vector3(), bb = new T.Box3(), b2 = new T.Box3(), m4 = new T.Matrix4(), inv = new T.Matrix4(), sz = new T.Vector3(), c = new T.Vector3(), fq = new T.Quaternion(), hq = new T.Quaternion();
  const SIDE = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0))).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -.9));
  return (f, d = .03) => { const sh = f.props.shield; if (!sh || sh.parent !== f.handL) return; const p0 = (sh.userData.pos0 ??= sh.position.clone());
    if (!n) { sh.updateWorldMatrix(true, true); inv.copy(sh.matrixWorld).invert(); bb.makeEmpty(); sh.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); bb.union(b2.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld))); });
      bb.getSize(sz); bb.getCenter(c); n = sz.x <= sz.y && sz.x <= sz.z ? new T.Vector3(Math.sign(c.x) || 1, 0, 0) : sz.y <= sz.z ? new T.Vector3(0, Math.sign(c.y) || 1, 0) : new T.Vector3(0, 0, Math.sign(c.z) || 1); }
    f.getWorldQuaternion(fq); f.handL.getWorldQuaternion(hq); sh.quaternion.copy(hq.invert().multiply(fq).multiply(SIDE));
    sh.position.copy(p0).add(v.copy(n).applyQuaternion(sh.quaternion).multiplyScalar(d)); }; })();
const qd = await Promise.all([0, 1].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(1), `qiDrummer${k}`)));                  // Qi's two drummers the lens is on
const trio = await Promise.all([0, 1, 2].map(k => copy('qiSwordsman0', () => EC.qiSwordsman(k), `qiMan${k}`)));                 // three of Qi's foot: they gasp in the mud, they run
const lu = await Promise.all([0, 1, 2].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `luMan${k}`)));                   // three of Luvale's: they beat the drums, they leap the mound, one makes the cut
const ld = await Promise.all([3, 5, 6].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), `luDrummer${k}`)));               // three of Luvale's row of drums the lens is on (two sticks each; never one of the three who leap)
const bearer = await copy('qiSwordsman0', () => EC.qiSwordsman(2), 'qiBearer'); bearer.props.banner = sets.banner(bearer.handR, {});
const armed = (f, on) => { for (const k of ['sword', 'shield', 'weapon']) if (f.props?.[k]) f.props[k].visible = on; };
for (const f of [...qd, ...ld]) armed(f, false); armed(bearer, false); if (bearer.props.shield) bearer.props.shield.visible = true;
// as clips 13 and 14 leave them (the lead, 2026-12-13 00:05): Lucian's crop tucked behind his belt (I13-4); Corin's copper sword at his LEFT hip, point down, never in his fist at the drum
function stow(obj, part, pos, dir) {
  part.add(obj); obj.position.set(0, 0, 0); obj.quaternion.identity(); part.updateWorldMatrix(true, true);
  const inv = part.matrixWorld.clone().invert(), box = new T.Box3();
  obj.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))); } });
  obj.quaternion.setFromUnitVectors(box.getCenter(V(0, 0, 0)).normalize(), V(...dir).normalize()); obj.position.set(...pos); obj.userData.hold = null; }
if (lucian.props.crop) stow(lucian.props.crop, lucian.hips, [-.17, .12, .15], [-.1, -1, .3]);
{ let o = corin.props.sword ?? corin.props.weapon; if (o) { while (o.parent && o.parent !== corin.handR) o = o.parent; if (o.parent === corin.handR) stow(o, corin.hips, [-.31, .1, .02], [-.12, -1, .3]); } }
// (sword-fight's kit reads a fighter's blade from props.weapon and props.tip: the cast's soldiers carry theirs as props.sword)
const tipUp = f => { const sw = f.props.sword; if (!sw || f.props.tip) return; f.updateMatrixWorld(true); const inv = sw.matrixWorld.clone().invert(), bx = new T.Box3(), b1 = new T.Box3(); sw.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); bx.union(b1.copy(o.geometry.boundingBox).applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))); });
  const tip = new T.Object3D(); tip.position.y = bx.max.y; sw.add(tip); f.props.tip = tip; f.props.weapon ??= sw; };
for (const f of [...lu, ...trio]) tipUp(f);
const cast = [haldor, bors, lucian, corin, ...qd, ...trio, ...lu, ...ld, bearer];
// the draws budget (700 a frame): a small piece of a figure casts no shadow of its own (its shadow lies inside the body's), and a drum is a few merged meshes with its skin left live (I15-6)
const trimShadows = (o, least = .26) => o.traverse(m => { if (!m.isMesh || !m.castShadow) return; m.geometry.computeBoundingSphere(); const sc = m.getWorldScale(new T.Vector3()); if (m.geometry.boundingSphere.radius * 2 * Math.max(sc.x, sc.y, sc.z) < least) m.castShadow = false; });
function freeze(g, keep = []) { g.updateWorldMatrix(true, true); const inv = g.matrixWorld.clone().invert(), by = new Map();
  g.traverse(o => { if (!o.isMesh || keep.includes(o) || o.userData.frozen || Array.isArray(o.material)) return; const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k); const key = o.material.uuid + '|' + Object.keys(geo.attributes).sort().join(); (by.get(key) ?? by.set(key, { m: o.material, list: [] }).get(key)).list.push({ geo, o }); });
  for (const { m, list } of by.values()) { const geo = mergeGeometries(list.map(l => l.geo), false); if (!geo) continue; const mesh = new T.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.frozen = true; mesh.name = 'frozen'; g.add(mesh); for (const l of list) l.o.visible = false; } }
for (const d of [...sets.qiDrums, ...sets.luDrums]) freeze(d, [d.userData.drum.skin]);
const story = { id: 'broken-blocks-2-clip15', subsEndAtCut: true, title: '长勺', englishTitle: 'The Third Drum', noTitle: true, noEndCard: true, english: true, fadeIn: 0, fadeOut: 0, posterTime: E.TB + .1, duration: END, fps: FPS, lines: LINES, labels: [] };
const director = await createDirector({ story, stage, cast, audioDir: K.AUDIO_DIR });
const act = (f, w, t, q = {}) => director.act(f, { phase: 0, stride: 0, ...w }, t, w.y !== undefined && q.y === undefined ? { ...q, y: w.y } : q);
const actD = (fig, r, t, q) => director.act(fig, { phase: 0, stride: 0, ...r }, t, q);
const headOf = f => { f.updateMatrixWorld(true); return f.head.localToWorld(V(0, .12, 0)); };
const stand = (f, m, pose, t) => { const r = A.resolve(f, { x: m.x, z: m.z, yaw: m.yaw, y: m.y }, pose); director.act(f, { phase: 0, stride: 0, ...r }, t, { ...(r.q ?? {}), y: m.y }); };

// ================================================================== the horses (horse-riding: the game's horse at 1.68; Haldor's in the cast's gilded barding)
const SIZE = B.CAV.size;
const hHa = EC.warhorse({ name: 'hHaldor', coat: 'white' }), hBo = R.createRideHorse({ name: 'hBors', coat: 'brown', size: SIZE }), hLu = R.createRideHorse({ name: 'hLucian', coat: 'chestnut', size: SIZE }), hCo = R.createRideHorse({ name: 'hCorin', coat: 'brown', size: SIZE });
for (const h of [hHa, hBo, hLu, hCo]) scene.add(h);
scene.updateMatrixWorld(true); for (const o of [...cast, hHa, hBo, hLu, hCo]) trimShadows(o);
// a standing horse is never still: it breathes, its ears and tail go, it throws its head and stamps on the frame of its sound (clip 12's, I12-4)
const LIFE = { ha: { blow: [E.HORSE_TOSS[0], E.HORSE_TOSS[2]], stamp: [E.HORSE_TOSS[1]], seed: 1 }, bo: { blow: [E.HA + 1.9], stamp: [E.KILL + .6], seed: 2 }, lu: { blow: [E.FADES - .3], stamp: [E.SPENT + 1.7], seed: 3 }, co: { blow: [E.FLASH + .1], stamp: [], seed: 4 } };
function standing(mark, yaw, t, { blow, stamp, seed }) {
  const st = R.standState(SIZE, { x: mark[0] + OX, z: mark[1] + OZ, yaw, G: F }); st.t = t;
  let b = 0, bu = 0; for (const tb of blow) { const e = bump(t, tb, 1.1); if (e > b) { b = e; bu = t - tb; } }
  st.neck = .72 + .025 * sin(t * 1.3 + seed) - .06 * b; st.headDown = .56 + .05 * sin(t * .8 + seed * 2) + .3 * b; st.headYaw = .1 * sin(t * .37 + seed * 1.7) + .14 * b * sin(bu * 26);
  st.ears = [.12 + .25 * max(0, sin(t * 1.9 + seed)) + .4 * b, .12 + .25 * max(0, sin(t * 2.3 + seed * 3)) + .4 * b]; st.tailSide = .28 * sin(t * 2.1 + seed * 5); st.tail = [.2 + .06 * sin(t * 1.1 + seed), -.2, -.12];
  for (const ts of stamp) { const u = (t - (ts + .08 - .34)) / .34; if (u <= 0 || u >= 1) continue; const k = (seed + stamp.indexOf(ts)) % 2, h = st.hooves[k], up = u < .78 ? sin(PI / 2 * u / .78) : 1 - ((u - .78) / .22) ** 2, fwd = [-sin(yaw), -cos(yaw)];
    st.hooves[k] = { ...h, p: [h.p[0] + fwd[0] * .1 * up, h.p[1] + .2 * up, h.p[2] + fwd[1] * .1 * up], planted: false, u: .5 * u }; }
  return st;
}
let tNow = 0;
const pH = G.perform(haldor);
// (the right wrist stays the carry's through the wave, as clip 12's raise: the sword stands on in the fist and never lies across it)
const put = (f, Pf, after = null) => q => { const { x, z, yaw, ...rest } = q; const p = Pf ? Pf.pose(tNow, { x, z, yaw }, rest) : rest; if (Pf) { delete p.wristR; delete p.freeR; } act(f, { x, z, yaw }, tNow, p); after?.(f); };
const mHa = R.createMount(hHa, haldor, put(haldor, pH)), mBo = R.createMount(hBo, bors, put(bors, null, boardOff)), mLu = R.createMount(hLu, lucian, put(lucian, null)), mCo = R.createMount(hCo, corin, put(corin, null));
// ---- Haldor's golden sword waved wildly (arm-gestures' cheer keys, as clip 12's raise: cocked low in 6 frames, up in 4; then swung out and over, pumped on "THIRD", and cut down toward the wall on "Defeat them ALL!").
// The hand stays on his sword side and above his shoulder until the last cut, which goes down outside the horse's neck: the blade is never across his face or his helmet, nor over the horse's head.
{ const top = [.3, .94, .1], out = [.66, .72, .12], over = [.2, .92, .32], down = [.52, .3, .8], f = t => round((t - E.UP) * FPS), N = f(SH.trudge) + 6;
  const lift = { liftR: .05, shrugR: .07 }, upB = { ...lift, spine: -.07, lean: -.08, twist: .08, tilt: .05, headPitch: .1 }, outB = { ...lift, spine: -.04, lean: -.05, twist: .16, tilt: .09 }, overB = { ...lift, spine: -.02, lean: .03, twist: -.05, tilt: .02 }, downB = { liftR: .02, spine: .08, lean: .14, twist: -.14, tilt: -.03, headPitch: -.04 };
  const w1 = f(E.SWAY1), w2 = f(E.SWAY2), th = f(E.THIRD), kl = f(E.KILL);
  pH.add(E.UP, { R: [{ f: 0, rest: true }, { f: 6, arm: [.12, .12, .2], elbow: [.6, -.8, -.1], ease: 'inout', bow: [0, 0, .2] }, { f: 10, arm: top, elbow: 'out', ease: 'in', bow: 0, drag: 0, max: .997 }, { f: w1 - 5, arm: top, elbow: 'out', live: .006 },
    { f: w1, arm: out, elbow: 'out', ease: 'soft', bow: 0 }, { f: w1 + 7, arm: over, elbow: 'out', ease: 'snap', bow: 0 }, { f: w1 + 14, arm: out, elbow: 'out', ease: 'soft', bow: 0 }, { f: w1 + 20, arm: top, elbow: 'out', ease: 'snap', bow: 0 },
    { f: w2 - 4, arm: top, elbow: 'out', live: .006 }, { f: w2 + 2, arm: out, elbow: 'out', ease: 'soft', bow: 0 }, { f: w2 + 9, arm: over, elbow: 'out', ease: 'snap', bow: 0 }, { f: w2 + 16, arm: out, elbow: 'out', ease: 'soft', bow: 0 },
    { f: th - 4, arm: [.42, .74, .1], elbow: 'out', ease: 'soft', bow: 0 }, { f: th, arm: top, elbow: 'out', ease: 'snap', bow: 0, drag: 0 }, { f: th + 8, arm: out, elbow: 'out', ease: 'soft', bow: 0 }, { f: th + 15, arm: top, elbow: 'out', ease: 'snap', bow: 0 },
    { f: kl - 5, arm: top, elbow: 'out', live: .006 }, { f: kl + 2, arm: down, elbow: 'out', ease: 'snap', bow: 0, drag: 0 }, { f: N, arm: down, elbow: 'out', live: .008 }],
  body: [{ f: -2, v: {} }, { f: 6, v: { spine: .06, lean: .05, twist: -.1, headPitch: -.04 }, ease: 'inout' }, { f: 10, v: upB, ease: 'in' }, { f: w1 - 5, v: upB }, { f: w1, v: outB, ease: 'soft' }, { f: w1 + 7, v: overB, ease: 'snap' }, { f: w1 + 14, v: outB, ease: 'soft' }, { f: w1 + 20, v: upB, ease: 'snap' },
    { f: w2 - 4, v: upB }, { f: w2 + 2, v: outB, ease: 'soft' }, { f: w2 + 9, v: overB, ease: 'snap' }, { f: w2 + 16, v: outB, ease: 'soft' }, { f: th, v: upB, ease: 'snap' }, { f: th + 8, v: outB, ease: 'soft' }, { f: th + 15, v: upB, ease: 'snap' }, { f: kl - 5, v: upB }, { f: kl + 2, v: downB, ease: 'snap' }, { f: N, v: downB }],
  marks: { up: 10, third: th, kill: kl + 2 }, frames: N }); }
// what the heads do: Haldor at his stalled men, round over his sword shoulder at the drums behind him on "Beat the drums", back to the wall on "Defeat"; Bors at his lord, then away to the ridge; Lucian at Corin, then at Qi
const keysAt = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * sm(keys[i][0] - min(.45, keys[i][0] - keys[i - 1][0]), keys[i][0], t); return keys.at(-1)[1]; };
const HA_YAW = [[0, .08], [E.SWAY1, -.22], [E.SWAY2, .18], [E.HA + 3.05, -1.0], [E.KILL - .35, -1.0], [E.KILL, .04]], HA_TW = t => -.3 * sm(E.HA + 2.65, E.HA + 3.05, t) * (1 - sm(E.KILL - .45, E.KILL - .05, t));
const BO_YAW = [[0, .55], [E.KILL + .25, .55], [E.KILL + .8, -.5]], LU_YAW = [[0, -.1], [E.PULL + .4, -.9], [E.NOW + .3, -.9], [E.TB, -.05]];
const seatHa = t => ({ hands: 'none', extra: { headYaw: keysAt(HA_YAW, t), headPitch: .04, spine: .014 * sin(t * 2.3), twist: HA_TW(t) } });
const seatBo = t => ({ hands: 'reins', extra: { headYaw: keysAt(BO_YAW, t), headPitch: -.04, spine: .012 * sin(t * 1.5 + 1), twist: .1 } });
const seatLu = t => ({ hands: 'left', extra: { headYaw: keysAt(LU_YAW, t), spine: .012 * sin(t * 1.6 + 2), twist: -.14 * sm(E.PULL, E.PULL + .6, t) * (1 - sm(E.NOW, E.TB, t)) } }), seatCo = t => ({ hands: 'left', extra: { headYaw: -.1 * sin(t * .33 + 1), spine: .012 * sin(t * 1.4 + 3) } });
// ---- change 2 (P5): Lucian on foot at the command drum's west (MARKS.lucianDrum) from 27.07 to 86.0, his horse riderless at its mark; arms at rest, his head to Qi, to Corin on his left as he tears the cloth and speaks, back to Qi on the first blow
// (Lucian 0.18 m further from Corin than the mark, away from him: on the mark Corin's drumming right arm stood 8-11 cm in
//  Lucian's left upper arm from the rip to the gates, the scout's INTO, B-37)
const LU_M = [B.MARKS.lucianDrum[0] - .087, B.MARKS.lucianDrum[1] + .157];
const LU_AT = { x: WX(LU_M[0]), z: WZ(LU_M[1]), y: groundAt(LU_M[0], LU_M[1]), yaw: EAST }, LU_HEAD = [[0, .1], [E.FLASH, .3], [E.PULL + .3, .7], [E.NOW + .3, .7], [E.TB, .12]];
const luIdle = A.idle(77, { base: { ...A.POSES.restStand }, energy: .25, kinds: ['shiftFoot'] }), luPose = t => ({ ...luIdle(t), headYaw: keysAt(LU_HEAD, t) });
// ---- the rear and the wheel (horse-riding: ridePath's rear on a horse that stands, then an arc away south of Bors and east, to where the record has him at 93 and 96); Bors's horse turns after his lord's
const HM = B.MARKS.haldor, BM = B.MARKS.bors, RS = BT0.rear + (E.REAR - SH.rear), wk = (s, x, z, o) => [s, WX(x), WZ(z), ...(o ? [o] : [])];
const pathHa = R.ridePath([wk(88, HM[0], HM[1], { stop: true }), wk(RS + 1.1, HM[0], HM[1], { stop: true }), wk(RS + 1.6, HM[0] - 1.1, HM[1] + .8), wk(RS + 1.95, HM[0] - .7, HM[1] + 2.4), wk(RS + 2.3, HM[0] + 1.2, HM[1] + 3.2), wk(RS + 2.75, HM[0] + 4.2, HM[1] + 3.9), wk(93, 119, -11.4), wk(94, 128.8, -8.6), wk(96, 160.7, -9.1), wk(97, 176.5, -9.2)],
  { horse: hHa, groundAt: () => F, yaw0: R.headingOf(-1, 0), rears: [{ at: RS, up: 9, hold: 16, down: 7 }] });
const pathBo = R.ridePath([wk(88, BM[0], BM[1], { stop: true }), wk(91.8, BM[0], BM[1], { stop: true }), wk(92.35, BM[0] + .3, BM[1] + 1.2), wk(93.1, BM[0] + 3.4, BM[1] + 4.0), wk(94.4, 124, -13.8), wk(96, 150.2, -13.3), wk(97, 166, -13.1)], { horse: hBo, groundAt: () => F, yaw0: R.headingOf(-1, 0), phase: .4 });

// ================================================================== the drums (drumming: one list of strikes a drummer, his arm's and his sound's)
// ---- Qi's third drum (S11): two spent drummers the lens is on, a mallet each; the other four are copies, far
const QDR = qd.map((f, i) => DR.drummer(f, { drum: sets.qiDrums[i], strikes: QI_STRIKES[i], hands: 'R', mallet: true, lift: 1.5, seed: 70 + i, tired: QI_TIRED }));
// ---- Corin at Luvale's covered drum (S13, S14; the lead, 2026-12-13 00:05): the drumstick lies ON the cloth where clips 13 and 14 put it (I13-3: a 0.6 m
//      mallet, its handle toward the duke's place); Corin takes it up in his right fist, rips the cloth off with his left hand, then beats
const great = sets.luDrums[10], greatCover = sets.covers[10];
{ const gp = great.getWorldPosition(V(0, 0, 0)); great.rotation.y = Math.atan2(WX(B.MARKS.corinDrum[0]) - gp.x, WZ(B.MARKS.corinDrum[1]) - gp.z); great.updateWorldMatrix(true, true); }   // (change 3: the drummer's side turned to Corin's mark, now (-19.75, 4.0), north-west of the drum; cineDrum.standAt puts the drummer on the drum's local +Z)
const mallet = (() => { const C0 = DR.drumHead(great).C.clone(), g = new T.Group(); g.name = 'drumstick'; DR.makeMallet(g, { length: .6 }); scene.add(g);
  const H0 = C0.clone().add(V(-.46, .05, -.24)), H1 = C0.clone().add(V(-.04, .05, -.1)); g.updateWorldMatrix(true, true); const box = new T.Box3(); g.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  g.quaternion.setFromUnitVectors(box.getCenter(V(0, 0, 0)).normalize(), H1.clone().sub(H0).normalize()); g.position.copy(H0); g.updateWorldMatrix(true, true);
  const m = g.children[0]; scene.attach(m); scene.remove(g); m.updateMatrixWorld(true); return m; })();   // (change 2, P5: Corin at the drum's north, MARKS.corinDrum; Lucian at its west, MARKS.lucianDrum: the drummer's side of this round drum is turned to Corin)
const STAND = { footL: [-.1, .012, 0], footR: [.11, -.015, 0], hips: [0, 0, .008], lean: 0, spine: -.02, headPitch: .02, armR: [.05, .08], elbowR: .2, armL: [.05, -.08], elbowL: .2 };
const AT_DRUM = { ...DR.DRUM_STANCE, footL: [-.14, .06, 0], footR: [.15, -.06, 0], hips: [0, .015, .04], lean: .07, armL: [.12, -.1], elbowL: .35, armR: [.2, .1], elbowR: .4 };
const stanceCo = t => { const k = sm(E.TAKE_M - .25, E.TAKE_M + .3, t); return k <= 0 ? STAND : k >= 1 ? AT_DRUM : A.blendPose(STAND, AT_DRUM, k, corin); };
const pC = G.perform(corin), CARRY_M = [.04, -.42, .46], TORN = [.62, .42, .3], headG = DR.drumHead(great);
const markCo = DR.standAt(corin, great, { reach: .8, stance: AT_DRUM, stickReach: mallet.userData.tip.length(), hands: 'R' });
const pullCo = DR.coverPull(greatCover, great, { hand: corin.handL, grab: E.PULL + 11 * F_, free: E.PULL + 17 * F_, land: P(-17.2, groundAt(-17.2, 3.7), 3.7), spin: 1, lift: .8 });   // (his left hand flings it east-north-east, across the rip's lens and away from Lucian at the west, not at the lens)
const malletRest = { p: mallet.position.clone(), q: mallet.quaternion.clone() };
const takeCo = pC.add(E.TAKE_M, G.pickUp(corin, { side: 'R', at: malletRest.p, carry: CARRY_M, reach: 12, wait: 4, lean: .12 }));
pC.add(E.PULL, DR.pullCover(corin, { side: 'L', at: pullCo.grip, to: TORN, rest: true }));
const warden = DR.drummer(corin, { drum: great, strikes: LORD_STRIKES, hands: 'R', sticks: { R: mallet }, perf: pC, start: { R: { arm: CARRY_M } }, lift: 1.5, stance: stanceCo, mark: markCo, keep: true, seed: 7 });
const _p = V(0, 0, 0), _q = new T.Quaternion(), _s = V(1, 1, 1);
/** The drumstick: on the cloth; in his fist from the grab (it turns into the fist's line in 4 frames); on the skin when he has left the drum for his horse. */
function malletAt(t, inHand) {
  mallet.visible = true;
  if (!inHand || t < takeCo.grab) { mallet.matrixAutoUpdate = false; mallet.matrix.compose(malletRest.p, malletRest.q, _s); mallet.matrix.decompose(mallet.position, mallet.quaternion, mallet.scale); mallet.updateMatrixWorld(true); return; }
  DR.carry(mallet, corin.handR);
  const k = sm(takeCo.grab, takeCo.grab + 4 * F_, t);
  if (k < 1) { _p.copy(malletRest.p).lerp(mallet.position, k); _q.copy(malletRest.q).slerp(mallet.quaternion, k); mallet.matrix.compose(_p, _q, _s); mallet.matrix.decompose(mallet.position, mallet.quaternion, mallet.scale); mallet.updateMatrixWorld(true); }
}
pullCo.prime(t => { warden.play(t, actD); corin.updateMatrixWorld(true); });
// ---- Luvale's row of ten (S13 in small, S15): three full figures at the drums the lens is nearest (their left hands rip the cloths away, their mallets answer Corin's), the other seven are copies whose cloths a hand
// that is not drawn takes the same way (I15-4): far, and soft
// (round 04 of the Opus Longspoon builder, the lead on round 05: "cho and drm stand small in the set's water under a large sky; the tests (S15, S8) are close and front-on, faces and drums filling the frame": the three
//  who play are drawn 2.0 m apart (DRUMMING's row is 1.8 m, ROW drummingMoves.js:97), drums 4 and 6 moved 3 m in toward 5 with their drummers and cloths, in this clip's own row shots only (the row is drawn only in
//  ROW's shots); the lenses then take the tests' own distances, level, so the frame's foot falls behind the drums and the water before them is out of the frame. INVENTIONS I15-23)
const ROW_DZ = { 4: 3.0, 6: -3.0 };
for (const [di, dz] of Object.entries(ROW_DZ)) { const d = sets.luDrums[di], c = sets.covers[di]; d.position.z += dz; d.updateMatrixWorld(true); let up = c?.parent, inD = false; while (up) { if (up === d) inD = true; up = up.parent; } if (c && !inD) { c.position.z += dz; c.updateMatrixWorld(true); } }
const ROW_FULL = [4, 5, 6], ROW_Z = i => B.MARKS.luDrums[i][1] + (ROW_DZ[i] ?? 0), ROW_X = i => B.MARKS.luDrums[i][0], landOf = i => P(ROW_X(i) + 1.5, groundAt(ROW_X(i) + 1.5, ROW_Z(i) - 1.9), ROW_Z(i) - 1.9);
const LDR = ROW_FULL.map((di, k) => { const fig = ld[k], drum = sets.luDrums[di], t0 = E.UNC + .07 * k, Pf = G.perform(fig);
  const pull = DR.coverPull(sets.covers[di], drum, { hand: fig.handL, grab: t0 + 11 * F_, free: t0 + 17 * F_, land: landOf(di), spin: 1, lift: .7 });
  Pf.add(t0, DR.pullCover(fig, { side: 'L', at: pull.grip }));
  const d = DR.drummer(fig, { drum, strikes: LU_STRIKES[di], hands: 'RL', mallet: true, lift: 1.15, seed: 90 + k, perf: Pf, keep: true });
  const life = bodyLife(90 + k), act = (f, r, tt, q) => actD(f, r, tt, life(q, tt));   // (B-42: at rest between his phrases a drummer stood still 1.2-1.4 s in `sees`: idle's breath and glance on his trunk and head)
  pull.prime(t => { d.play(t, act); fig.updateMatrixWorld(true); }); return { fig, d, pull, di, act }; });
const ROW_FAR = [0, 1, 2, 3, 7, 8, 9].map((di, k) => { const c = sets.covers[di], t0 = E.UNC + .04 + .05 * ((k * 3) % 5), a = t0 + 11 * F_, b = t0 + 17 * F_, d = b + .5; freeze(c); c.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const par = c.parent, p0 = c.position.clone(), q0 = c.quaternion.clone(), w0 = c.getWorldPosition(V(0, 0, 0)), up = w0.clone().add(V(-.3, .55, -.75)), land = landOf(di).add(V(0, .2, 0)), tip = new T.Quaternion(), ax = V(1, 0, .4).normalize();
  /** a far cloth: lifted off by its rim, thrown on an arc, and lying where it lands, as one stiff piece */
  const pose = t => { if (t < a) { c.position.copy(p0); c.quaternion.copy(q0); return; } const u = sm(a, b, t), v = clamp((t - b) / (d - b)), w = w0.clone().lerp(up, u).lerp(land, v * v * (3 - 2 * v)); w.y += .7 * sin(PI * v);
    c.position.copy(par.worldToLocal(w)); c.quaternion.copy(q0).multiply(tip.setFromAxisAngle(ax, -.9 * u * (1 - v) + PI * v)); };
  return { di, pose }; });

// ================================================================== the few who are full figures
// ---- B-27: the three of Qi's who stand gasping (III.5), each with room round him and each his own way, COPIED from BODY_ACTING's breathe-hard idle (bodyActingMoves.js:337: A.idle over the kit's own fitted
//  poses, A.posesFor): g0 bent over (hunch; seed 141, shifting his feet and looking down), g1 leaning on his sword, point down (leanOnWeapon; 147, hitching and looking down), g2 upright with his chest sunk
//  (restStand; 153, his chin coming up), each his own breath. They stand on GSPOT's marks from the battle's 70 to its 97; g2 is turned to the cavalry that passes north of him
const GM = GSPOT.ms.map(([x, z], k) => ({ x: WX(x), z: WZ(z), y: groundAt(x, z), yaw: WEST + [.1, -.08, .7][k] }));
const GPS = trio.map(f => A.posesFor(f));
const gaspPose = [A.idle(141, { base: GPS[0].hunch, kinds: ['shiftFoot', 'lookDown'], energy: .6, alive: 1.6, rate: .55, period: 1.1, arms: .3, carry: 'R' }),
  A.idle(147, { base: GPS[1].leanOnWeapon, kinds: ['hitch', 'lookDown'], energy: .6, alive: 1.5, rate: .62, period: 1.3, arms: .2 }),
  A.idle(153, { base: GPS[2].restStand, kinds: ['chinUp', 'shiftFoot'], energy: .6, alive: 1.5, rate: .5, period: 1.2, arms: .3, carry: 'R' })];
// A held sword or board is kept out of the ground: the forearm that carries it bends until its lowest point is clear of the block under it (the gasping three lean over their swords in the mud; a leaper's
// sword passes the mound; a runner's passes the mud). No arm is moved for anything else.
const _pb = new T.Box3();
function clearProps(f, margin = .05) {
  for (const [prop, fore] of [[f.props.sword ?? f.props.weapon, f.foreR], [f.props.shield, f.foreL]]) { if (!prop || !prop.visible || !fore) continue; let sign = 0;
    for (let i = 0; i < 18; i++) { f.updateMatrixWorld(true); _pb.setFromObject(prop); if (_pb.isEmpty()) break; let gy = -Infinity; for (const x of [_pb.min.x, _pb.max.x, (_pb.min.x + _pb.max.x) / 2]) for (const z of [_pb.min.z, _pb.max.z, (_pb.min.z + _pb.max.z) / 2]) gy = max(gy, groundAt(x - OX, z - OZ));
      const low = _pb.min.y - gy - margin; if (low >= 0) break;
      if (!sign) { fore.rotation.x += .1; f.updateMatrixWorld(true); _pb.setFromObject(prop); sign = _pb.min.y - gy - margin > low ? 1 : -1; if (sign < 0) fore.rotation.x -= .2; continue; }
      fore.rotation.x += .1 * sign; }
    // (B-39, the scout's HELD at 59.70 and the sweep's SUNK at 59.1: laid 9 cm lower on his back, the walk above did not clear m7south3's sword of the
    //  mud, and where it did, it turned his forearm 10 cm into it. Then the elbow, and failing it the shoulder with the elbow, is set to the nearest
    //  angle that holds the blade 5 cm clear AND the arm out of the ground (rest.js lowestBody, as the scout measures it))
    const G = (x, z) => groundAt(x - OX, z - OZ), right = fore === f.foreR, arm = right ? f.armR : f.armL, chain = new Set(right ? ['armR', 'foreR'] : ['armL', 'foreL']);
    const lowOf = () => { f.updateMatrixWorld(true); _pb.setFromObject(prop); if (_pb.isEmpty()) return 0; let gy = -Infinity; for (const x of [_pb.min.x, _pb.max.x, (_pb.min.x + _pb.max.x) / 2]) for (const z of [_pb.min.z, _pb.max.z, (_pb.min.z + _pb.max.z) / 2]) gy = max(gy, groundAt(x - OX, z - OZ)); return _pb.min.y - gy - margin; };
    const good = () => lowOf() >= 0 && lowestBody(f, G, { only: chain }).under <= .02;
    if (!good()) { const e0 = fore.rotation.x, s0 = arm?.rotation.x ?? 0; let best = null;
      find: { for (let i = 1; i <= 32; i++) for (const d of [i * .1, -i * .1]) { fore.rotation.x = e0 + d; if (good()) { best = [0, d]; break find; } }
        if (arm) for (let i = 1; i <= 16; i++) for (const d1 of [i * .1, -i * .1]) { arm.rotation.x = s0 + d1; for (let j = 0; j <= 16; j++) for (const d2 of j ? [j * .2, -j * .2] : [0]) { fore.rotation.x = e0 + d2; if (good()) { best = [d1, d2]; break find; } } } }
      if (arm) arm.rotation.x = s0 + (best?.[0] ?? 0); fore.rotation.x = e0 + (best?.[1] ?? 0); } }
  f.updateMatrixWorld(true); }
// g2 is struck where he stands by the flank archer's arrow (REN2, below): ARCHERY's struck man, COPIED (archeryMoves.js 196-206): AR.stagger on the hit, then AR.fallBackward over 22 frames from 0.2 s after
//  it, the arrow standing in his chest (the archer's stick)
const G2 = { hit: null };
function gaspOne(k, s) { const f = trio[k]; let m = GM[k], p = gaspPose[k](s);
  if (k === 2 && G2.hit && s >= G2.hit.t) { const st = AR.stagger([G2.hit], s, { mass: 1, facing: m.yaw }), kf = clamp((s - G2.hit.t - .2) / (22 * F_));
    if (kf > 0) { const { yLift, down, ...keys } = AR.fallBackward(kf, f); act(f, { x: m.x + st.push[0], z: m.z + st.push[1], yaw: m.yaw }, s, { ...laidBack(keys, (kf - .6) / .4), y: m.y + yLift, freeR: true }); f.updateMatrixWorld(true);
      restOn(f, gWf, { lying: clamp((kf - .8) / .2) }); return; }   // (B-38: his bent knee had his shin 11 cm in the ground as he lay: the legs go straight as he lands, and what is under lifts him)
    p = { ...p, lean: (p.lean ?? 0) + st.lean, twist: (p.twist ?? 0) + st.twist, spine: (p.spine ?? 0) + st.spine, headPitch: (p.headPitch ?? 0) + st.headPitch, tilt: (p.tilt ?? 0) + st.tilt }; m = { ...m, x: m.x + st.push[0], z: m.z + st.push[1] }; }
  stand(f, m, p, s); clearProps(f); }
function gaspAt(s) { for (let k = 0; k < 3; k++) gaspOne(k, s); }
// ---- run3's lens runs before three of the record's own runners (they are drawn as the copies they are: nobody hidden for them)
const runRoute = RUN.trio.map((m, k) => { const keys = []; for (let s = BT0.run3 - .8; s <= BT0.run3 + 2.4; s += .25) { const w = whereOf(m, s); keys.push([+s.toFixed(2), WX(w.x), WZ(w.z)]); } return route(keys, { leg: trio[k] }); });
const runMid = s => { const p = runRoute.map(r => r(s)); return [(p[0].x + p[1].x + p[2].x) / 3, (p[0].z + p[1].z + p[2].z) / 3]; };
// ---- the one cut (B-27: HORSE_RIDING's cut from the saddle, COPIED below from skillTests/horseRidingMoves.js 63-78: carried upright, wound up in 9 frames, down in 3, through in 5; on the record's own blow
//  from a Luvale saddle on a bearer), and the banner that topples with him (I15-3). The rider and the bearer are full figures from the battle's 70 to its 97 (KIT_IDS): nobody stands in for them in one shot only
const gyC = groundAt(CUT.v[0], CUT.v[1]), XM = { x: WX(CUT.v[0]), z: WZ(CUT.v[1]) }, T1 = E.CUTAT, yawX = yawTo(-CUT.line[0], -CUT.line[1]);
const gWf = (x, z) => groundAt(x - OX, z - OZ), frameAt = t => round(t * FPS) / FPS;
// (render pass 2026-12-17, the motion check's "lurches": the field's ground is patches one block higher (the orange), and a galloping horse's body steps 1 m in ONE frame where it crosses a patch's edge: luMan2 in meet
//  at 56.25 s, 56% of the frame. The meet's riders go by a ground blurred over 4.8 m (25 samples, 1.2 m apart), so the step is a ramp over some frames: the same ridePath, only its groundAt)
const gRide = (x, z) => { let g = 0; for (const dx of [-2.4, -1.2, 0, 1.2, 2.4]) for (const dz of [-2.4, -1.2, 0, 1.2, 2.4]) g += gWf(x + dx, z + dz); return g / 25; };
const playK = (fig, p, t = 0) => { const r = A.resolve(fig, { y: gyC }, p); act(fig, { x: r.x, z: r.z, yaw: r.yaw, y: gyC }, t, { ...r.q, y: gyC, ...(p.lie ? { lie: p.lie } : {}) }); return r; };
const placeK = (fig, p, mark, t = 0) => playK(fig, { ...p, x: mark.x, z: mark.z, yaw: mark.yaw }, t);
const BEAR = { ...A.POSES.restStand, armR: [.5, .13], elbowR: .9 }, BEAR_A = { ...BEAR, lean: -.12, spine: -.06, headPitch: -.1 }; delete BEAR.wristR; delete BEAR_A.wristR;
// HORSE_RIDING's blows from the saddle (the test exports only createMoves: its helpers are COPIED here by their numbers, skillTests/horseRidingMoves.js 63-78 and 428)
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const hrReach = (fig, base, o) => ({ ...base, ...A.reach(fig, base, { side: 'R', ...o }) });
const hrCutPoses = (fig, hit, { lean = .14, twist = .28, tilt = -.1 } = {}, thru = null) => (fig.props.weapon ? {
  carry: hrReach(fig, { lean: 0 }, { toward: [.45, -.1, .75], extend: .5, blade: [.1, .97, .15] }),
  wind: hrReach(fig, { lean: -.04, twist: -.38, tilt: .06 }, { toward: [.55, .8, -.3], extend: .78, blade: [.2, .55, -.8] }),
  hit: hrReach(fig, { lean, twist, tilt }, { toward: hit, extend: 1, blade: 'arm' }),
  thru: hrReach(fig, { lean: lean + .03, twist: twist + .25, tilt: tilt * .6 }, { toward: thru ?? [hit[0] * .55, hit[1] - .28, -.7], extend: .96, blade: 'arm' }),
} : null);
const hrCutAt = (fig, C, tc) => s => { if (!C) return {}; const f = (s - tc) * FPS, mix = (a, b, k) => A.blendPose(a, b, k, fig, true);
  return f < -13 ? C.carry : f < -4 ? mix(C.carry, C.wind, ease((f + 13) / 9)) : f < -3 ? C.wind : f <= 0 ? mix(C.wind, C.hit, ((f + 3) / 3) ** 1.4) : f < 5 ? mix(C.hit, C.thru, 1 - (1 - f / 5) ** 2) : f < 26 ? mix(C.thru, C.carry, ease((f - 9) / 16)) : C.carry; };
const towardOf = (fig, st, point) => { fig.updateMatrixWorld(true); const d = point.clone().sub(fig.armR.getWorldPosition(V(0, 0, 0))), c = cos(st.yaw), sn = sin(st.yaw); const n = d.length() || 1; return [(d.x * c - d.z * sn) / n, d.y / n, (-d.x * sn - d.z * c) / n]; };
const BRACE = { armL: [1.15, -.2], elbowL: 1.15, wristL: [-.72, .22, -.18], twist: -.4, lean: .12, headYaw: -.25 }, GUARD = BRACE;
const guardAt = (tc, from = 14) => s => { const k = sm(tc - from * F_, tc - (from - 7) * F_, s); return Object.fromEntries(Object.entries(GUARD).map(([key, val]) => [key, Array.isArray(val) ? val.map(x => x * k) : val * k])); };
// the armed carry (horseRidingMoves.js:428): the sword fist where cineRide.armedCarry puts it, the blade standing up out of it (the sword's own hold 'upright')
const carryKeys = (m, st, p, o = {}) => { m.horse.pose(st); const q = m.keys(st, { hands: 'left', path: p, ...o }); q.ikR = R.armedCarry(m.rider, q._seat.hipsW, st.yaw).toArray(); return q; };
const rideCarry = (m, st, p, o = {}) => { const q = carryKeys(m, st, p, o); m.put(q); return q; };
const holdUp = f => { let o = f.props.sword ?? f.props.weapon; if (!o) return; while (o.parent && o.parent !== f.handR) o = o.parent; if (o.parent === f.handR) o.userData.hold = 'upright'; };
// the hidden riders lie along their horses' necks until they push off (clip12.js:289: lean .42 and a breath) and sit up in the 0.4 s before it (MAGIC_VFX S17, HORSE_RIDING II `start`)
const TPS = new Map(), pushOf = idx => { if (!TPS.has(idx)) { let tp = 86; for (let s = 83; s < 93; s += .05) if ((battle.horseOf(idx, s).speed ?? 0) > .8) { tp = s; break; } TPS.set(idx, tp); } return TPS.get(idx); };
const lurk = (idx, s) => { const tp = pushOf(idx), k = 1 - sm(tp - .3, tp + .1, s); return k <= 0 ? null : { lean: (.42 + .012 * sin(s * 2.1 + idx)) * k, headPitch: -.2 * k }; };
// a record horse's track as ridePath keys (the battle's metres to the world's; a standing horse holds its key)
const trackKeys = (idx, s0, s1, { dt = .2, map = null } = {}) => { const keys = []; let last = null;
  for (let s = s0; s <= s1 + 1e-6; s += dt) { const h = battle.horseOf(idx, s); let x = WX(h.x), z = WZ(h.z); if (map) [x, z] = map(s, x, z); const still = (h.speed ?? 0) < .15;
    if (still && last?.still) { x = last.x; z = last.z; } keys.push([+s.toFixed(3), x, z, ...(still ? [{ stop: true }] : [])]); last = { x, z, still }; }
  return keys; };
const hCut = R.createRideHorse({ name: 'hCutter', coat: 'chestnut', size: SIZE }); scene.add(hCut);
const cutter = lu[0], CB = CUT.b, tcB = CB.t;
const CH = (() => { const h = battle.horseOf(CB.by, tcB), a0 = battle.horseOf(CB.by, tcB - .4), a1 = battle.horseOf(CB.by, tcB + .2), fw = unit(a1.x - a0.x, a1.z - a0.z), v = max(5, hypot(a1.x - a0.x, a1.z - a0.z) / .6);
  return { x: WX(h.x), z: WZ(h.z), f: fw, v }; })();
// (B-27, the lead, 23:10: a barded horse of the record filled the cut's picture. The blow, the horse's straight gallop through it and the bearer's mark are moved together, up to 4.5 m, to the
//  nearest place where the test's cut5 lens (horseRidingMoves.js:552) and its line to the two have 0.3 m of room; the bearer's run from where the record has him 2.4 s before is kept as short as it can be)
const CUT_SHIFT = (() => { try {
  const f = CH.f, r = [-f[1], f[0]], dx0 = XM.x - CH.x, dz0 = XM.z - CH.z, al0 = dx0 * f[0] + dz0 * f[1], la0 = dx0 * r[0] + dz0 * r[1], sg = Math.sign(la0) || 1, lat = sg * 1.3;   /* (the arm's solve puts him 1.25-1.35 m off the horse's line, where the blade reaches) */
  const W0 = [CH.x + f[0] * clamp(al0, -.3, .6) + r[0] * lat, CH.z + f[1] * clamp(al0, -.3, .6) + r[1] * lat], st = whereOf(CUT.victim, tcB - 2.4), S0 = [WX(st.x), WZ(st.z)];
  const T = framesOf(SH.cut, SH.wheel, t => btOf(t, 'cut'), [CUT.killer.id, CUT.victim.id], W0, 36);
  const lensAt = (W, d0, ok, hy) => { const o = max(abs(ok) * abs(lat), 1.2) * sg * Math.sign(ok); return t => { const d = d0 - .45 * max(0, t - SH.cut); return { pos: [W[0] - f[0] * d + r[0] * o, gyC + hy, W[1] - f[1] * d + r[1] * o], look: [W[0] - f[0] * .1 - r[0] * .3 * sg, gyC + 2.0, W[1] - f[1] * .1 - r[1] * .3 * sg], fov: 44 }; }; };
  const run0 = hypot(W0[0] - S0[0], W0[1] - S0[1]), cands = [];
  for (const a of [0, -1.5, 1.5, -3, 3, -4.5, 4.5, -6, 6]) for (const b of [0, -1.5, 1.5, -3, 3]) { const n = hypot(a, b); if (n > 6.2) continue; const sh = [f[0] * a + r[0] * b, f[1] * a + r[1] * b];
    if (abs(groundAt(CUT.v[0] + sh[0], CUT.v[1] + sh[1]) - gyC) > .25) continue; cands.push({ sh, n, run: hypot(W0[0] + sh[0] - S0[0], W0[1] + sh[1] - S0[1]) }); }
  const VAR = [[6.6, 1.4, 1.75], [5.6, 1.4, 1.75], [6.6, 2.2, 1.75], [7.6, 1.4, 1.75], [6.6, -1.4, 1.75], [6.6, 1.4, 2.6], [5.6, 1.4, 2.6], [6.6, 2.2, 2.6], [6.6, -1.4, 2.6], [6.6, 1.4, 3.4], [5.6, 1.4, 3.4], [6.6, -1.4, 3.4], [6.6, 1.4, 4.2], [6.6, -1.4, 4.2]];
  let best = null;
  for (const c of cands) for (const [vi, [d0, ok, hy]] of VAR.entries()) { const rm = viewRoom(T, lensAt([W0[0] + c.sh[0], W0[1] + c.sh[1]], d0, ok, hy)), cost = .6 * c.n + .5 * max(0, c.run - run0) + .2 * vi + (rm.w >= 0 ? -100 : -10 * rm.w);
    if (!best || cost < best.cost) best = { ...c, d0, ok, hy, w: rm.w, who: rm.who, cost }; }
  console.info(`clip15 B-27 cut place: moved ${best.n.toFixed(1)} m (${best.sh.map(v => v.toFixed(2))}), the test's lens ${best.d0} m back ${best.ok} out ${best.hy} m up, what it sees close ${best.w.toFixed(2)} ${best.who}, the bearer's run ${best.run.toFixed(1)} m (was ${run0.toFixed(1)}) of ${cands.length} places`);
  return best; } catch (e) { console.error('clip15: the cut place could not be searched: ' + e.message); return null; } })();
if (CUT_SHIFT) { CH.x += CUT_SHIFT.sh[0]; CH.z += CUT_SHIFT.sh[1]; XM.x += CUT_SHIFT.sh[0]; XM.z += CUT_SHIFT.sh[1]; }
// (his horse: the record's own track from the battle's 70, eased onto one straight gallop through the blow from 3.1 s before it and back onto the record's by 1.7 s after it (B-04: on the record's own route the
//  horse slowed at the blow and came over the bearer); the bearer stands outside its lane, 1.35 m from its middle line, and the arm is solved to him there)
const cutW = s => sm(tcB - 3.1, tcB - 1.6, s) * (1 - sm(tcB + .6, tcB + 1.7, s));
const pathCut = R.ridePath(trackKeys(CB.by, 70, 97.5, { dt: .1, map: (s, x, z) => { const w = cutW(s); if (w <= 0) return [x, z]; const lx = CH.x + CH.f[0] * CH.v * (s - tcB), lz = CH.z + CH.f[1] * CH.v * (s - tcB); return [x + (lx - x) * w, z + (lz - z) * w]; } }),
  { horse: hCut, groundAt: gWf, yaw0: R.headingOf(1, 0), phase: .3 });
const mCut = R.createMount(hCut, cutter, put(cutter, null));
let cutM = null, CUT_POSES = null, CUT_FALL = null, CUT_MARK = null, cutArm = null;
try { armed(cutter, true); { const sw = cutter.props.sword; if (sw?.userData.restQ) sw.quaternion.copy(sw.userData.restQ); }
  const st = pathCut.at(tcB), fwd = [-sin(st.yaw), -cos(st.yaw)], rgt = [cos(st.yaw), -sin(st.yaw)], LANE = 1.35;
  const rel = p => { const dx = p.x - st.x, dz = p.z - st.z; return [dx * fwd[0] + dz * fwd[1], dx * rgt[0] + dz * rgt[1]]; }, from = (al, la) => ({ x: st.x + fwd[0] * al + rgt[0] * la, z: st.z + fwd[1] * al + rgt[1] * la });
  const [al0, la0] = rel(XM), side = Math.sign(la0) || 1;
  let mark = from(clamp(al0, -.3, .6), side * max(LANE, abs(la0))); const h5 = pathCut.at(tcB - .5), yawB = yawTo(h5.x - mark.x, h5.z - mark.z);
  const standB = m => { placeK(bearer, BEAR, { x: m.x, z: m.z, yaw: yawB }, T1); bearer.updateMatrixWorld(true); };
  standB(mark); const top = () => { const b = new T.Box3().setFromObject(bearer.head); return V((b.min.x + b.max.x) / 2, b.max.y - .05, (b.min.z + b.max.z) / 2); }; let want = top();
  const body = side > 0 ? { lean: .2, twist: .3, tilt: -.5 } : { lean: .2, twist: -.2, tilt: .22 }; let out = [.5 * side, -.85, .16];
  const thruOf = o => side > 0 ? null : [o[0] * 1.15, o[1] - .2, -.55];
  const bladeAt = () => cutter.props.weapon.localToWorld(V(0, cutter.props.tip.position.y * .9, 0));
  const pose = () => { CUT_POSES = hrCutPoses(cutter, out, body, thruOf(out)); hCut.pose(st); mCut.ride(st, { hands: 'left', path: pathCut, extra: CUT_POSES.hit }); cutter.updateMatrixWorld(true); return bladeAt(); };
  for (let n = 0; n < 14; n++) { const at = pose(), [ea, el] = rel(want).map((v, i) => v - rel(at)[i]), ey = at.y - want.y; if (abs(ey) < .03 && hypot(ea, el) < .06) break;
    out = [clamp(out[0] + side * el / 1.6, -1.2, 1.2), out[1] - ey / 1.6, clamp(out[2] + ea / 1.6, -.6, .8)]; }
  const at = pose(), [aa, la] = rel(at);
  { const [am, lm] = rel(mark), da = clamp(aa - am, -.6, .6), dl = clamp(la - lm, -.6, .6), lN = side * max(LANE - .1, side * (lm + dl)); mark = from(am + da, lN); }
  standB(mark); CUT_MARK = { x: mark.x, z: mark.z, yaw: yawB };
  cutArm = hrCutAt(cutter, CUT_POSES, tcB);
  CUT_FALL = A.collapse(bearer, { at: T1, kind: 'knees', from: BEAR_A, mark: { ...CUT_MARK, y: gyC }, dir: fwd, ground: gyC });
  cutM = { X: () => ({ ...BEAR_A, x: CUT_MARK.x, z: CUT_MARK.z, yaw: CUT_MARK.yaw }) };
  console.info(`clip15 cut from the saddle: side ${side}, the bearer ${abs(rel(mark)[1]).toFixed(2)} m from the horse's line, the blade ${(at.y - top().y).toFixed(3)} m over his head top and ${hypot(at.x - top().x, at.z - top().z).toFixed(2)} m off it, gallop ${CH.v.toFixed(1)} m/s`);
} catch (e) { console.error('clip15: the cut from the saddle could not be solved: ' + e.message); cutM = null; }
if (!cutArm) { const C0 = hrCutPoses(cutter, [1, 0, 0]); cutArm = () => C0?.carry ?? {}; }
const banner = bearer.props.banner, B0 = { p: banner.position.clone(), q: banner.quaternion.clone(), s: banner.scale.clone() }; let bannerCut = null;
// the bearer: where the record has him (a cineGait route over his own track) until 2.4 s before the blow; 0.45 m short of where it finds him by 0.85 s before it; the last step to it facing the horse
const bearerRoute = (() => { const keys = []; for (let s = 70; s <= tcB - 2.4 + 1e-6; s += .25) { const w = whereOf(CUT.victim, s); keys.push([+s.toFixed(2), WX(w.x), WZ(w.z)]); }
  if (CUT_MARK) { const fw = [-sin(CUT_MARK.yaw), -cos(CUT_MARK.yaw)], k0 = keys.at(-1); keys.push([+(tcB - .85).toFixed(3), CUT_MARK.x - fw[0] * .45, CUT_MARK.z - fw[1] * .45], [+(tcB - .5).toFixed(3), CUT_MARK.x, CUT_MARK.z], [tcB + 12, CUT_MARK.x, CUT_MARK.z]);
    console.info(`clip15 B-27 bearer: ${hypot(k0[1] - CUT_MARK.x, k0[2] - CUT_MARK.z).toFixed(2)} m from his record place at ${k0[0]} to the blow's mark by ${(tcB - .5).toFixed(2)}`); }
  return route(keys, { leg: bearer }); })();
/** The banner: in his fist until the blade reaches him, then its own: the pole drops to the mud and goes over, away from the blow, in 24 frames, and lies. */
function bannerAt(t, repose) {
  if (t < T1 + .06) { if (banner.parent !== bearer.handR) { bearer.handR.add(banner); banner.position.copy(B0.p); banner.quaternion.copy(B0.q); banner.scale.copy(B0.s); } return; }
  if (!bannerCut) { playK(bearer, cutM.X(T1), T1); if (banner.parent !== bearer.handR) { bearer.handR.add(banner); banner.position.copy(B0.p); banner.quaternion.copy(B0.q); banner.scale.copy(B0.s); } bearer.updateMatrixWorld(true);
    bannerCut = { p: banner.getWorldPosition(V(0, 0, 0)), q: banner.getWorldQuaternion(new T.Quaternion()), s: banner.getWorldScale(V(1, 1, 1)) }; repose?.(); }
  if (banner.parent !== scene) scene.add(banner);
  const u = clamp((t - T1 - .06) / .8), fall = u * u * (3 - 2 * u) ** 1 * (.5 + .5 * u), dir = unit(CUT.line[0] * .8 + CUT.line[1] * .6, CUT.line[1] * .8 - CUT.line[0] * .6), axis = V(dir[1], 0, -dir[0]);
  const foot = bannerCut.p.clone(); foot.y = gyC + .04 + (bannerCut.p.y - gyC - .04) * (1 - sm(0, .35, u)) ; foot.x += dir[0] * .5 * u; foot.z += dir[1] * .5 * u;
  const tip = new T.Quaternion().setFromAxisAngle(axis, (PI / 2 - .03) * min(1, fall) - .05 * bump(u, .86, .14));
  banner.position.copy(foot); banner.quaternion.copy(tip).multiply(bannerCut.q); banner.scale.copy(bannerCut.s); banner.updateMatrixWorld(true);
}
const _qa = new T.Quaternion(), _qb = new T.Quaternion(), _qp = new T.Quaternion();
/** Through the level cut's strike the kit lays the blade back in the forearm's own line (for four frames it ran 10 cm inside this figure's armoured arm: the grips check). Here the wrist swings it out past the elbow instead, up to 43 degrees, by how nearly the two lie in one line: a turn that grows and goes with the pose, so no frame jumps. */
function liftBlade(fig) { const sw = fig.props.sword, tip = fig.props.tip; fig.updateMatrixWorld(true);
  const a = sw.getWorldPosition(V(0, 0, 0)), b = tip.getWorldPosition(V(0, 0, 0)).sub(a).normalize(), e = fig.foreR.getWorldPosition(V(0, 0, 0)), fa = fig.handR.getWorldPosition(V(0, 0, 0)).sub(e).normalize();
  const k = sm(.55, .9, -b.dot(fa)); if (k <= 0) return;
  const o = e.clone().sub(fig.getWorldPosition(V(0, 0, 0))); o.y = 0; const u = o.addScaledVector(fa, -o.dot(fa)); if (u.lengthSq() < .0025) return; u.normalize().add(V(0, .2, 0));   // (out from the body past the elbow, and a little up: over the forearm lies the upper arm)
  _qa.setFromUnitVectors(b, b.clone().addScaledVector(u, .95 * k).normalize()); fig.handR.parent.getWorldQuaternion(_qp); fig.handR.quaternion.premultiply(_qb.copy(_qp).invert().multiply(_qa).multiply(_qp)); fig.updateMatrixWorld(true); }
// (the sword kept out of its own arm: after the pose, if any corner of the blade or hilt more than 10 cm from the fist lies inside the upper arm or
//  forearm that holds it, the wrist turns in steps of 0.15 rad, about its pitch and then its roll, to the turn that leaves it least inside; the
//  delivery's grips-through found the leap's carry and the cut's blade 7-10 cm into the upper arm)
const _pv = new T.Vector3(), _pq = new T.Vector3(), _pi = new T.Matrix4(), _hw = new T.Vector3();
const armMeshes = (root, stop) => { const out = []; root.traverse(o => { if (!o.isMesh || !o.visible) return; for (let x = o; x && x !== root; x = x.parent) if (x === stop) return; o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); out.push(o); }); return out; };
function armDeep(fig, sw, arms) { fig.updateMatrixWorld(true); fig.handR.getWorldPosition(_hw); let deep = 0; const inv = arms.map(m => _pi.copy(m.matrixWorld).invert().clone());
  sw.traverse(o => { if (!o.isMesh || !o.visible) return; const bb = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox);
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, (bb.min.y + bb.max.y) / 2, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { _pv.set(x, y, z).applyMatrix4(o.matrixWorld); if (_pv.distanceTo(_hw) < .1) continue;
      arms.forEach((m, i) => { const gb = m.geometry.boundingBox; _pq.copy(_pv).applyMatrix4(inv[i]); const d = min(_pq.x - gb.min.x, gb.max.x - _pq.x, _pq.y - gb.min.y, gb.max.y - _pq.y, _pq.z - gb.min.z, gb.max.z - _pq.z); if (d > deep) deep = d; }); } });
  return deep; }
function clearArm(fig) { const sw = fig.props.sword ?? fig.props.weapon; if (!sw?.visible || !fig.armR || !fig.handR) return;
  const arms = armMeshes(fig.armR, fig.handR); let d = armDeep(fig, sw, arms); if (d <= .004) return; const r = fig.handR.rotation;
  for (const ax of ['x', 'z']) { const r0 = r[ax]; let best = d, bv = r0; for (const st of [.15, -.15, .3, -.3, .45, -.45, .6, -.6, .75, -.75, .9, -.9]) { r[ax] = r0 + st; const e = armDeep(fig, sw, arms); if (e < best - 1e-4) { best = e; bv = r[ax]; if (e <= .004) break; } } r[ax] = bv; d = best; if (d <= .004) break; }
  fig.updateMatrixWorld(true); }
function cutterAt(s) { const st = pathCut.at(s); hCut.pose(st); armed(cutter, true); const lk = lurk(CB.by, s); mCut.ride(st, { hands: 'left', path: pathCut, extra: lk ? { ...cutArm(s), ...lk } : cutArm(s) }); }
function bearerBody(s) { const tc = s - BT0.cut + SH.cut;   // (the fall and the banner keep the cut's own clock: the film's time of the blow is T1)
  if (cutM && CUT_FALL && s >= tcB) { const { x, z, yaw, ...rest } = CUT_FALL(tc); act(bearer, { x, z, yaw, y: gyC }, tc, rest); return; }
  if (cutM && s >= tcB - .5) { playK(bearer, { ...A.blendPose(BEAR, BEAR_A, sm(T1 - .35, T1 - .1, tc), bearer), x: CUT_MARK.x, z: CUT_MARK.z, yaw: CUT_MARK.yaw }, tc); return; }
  const w = bearerRoute(s); act(bearer, w, tc, { y: groundAt(w.x - OX, w.z - OZ), ...BEAR }); }
function bearerAt(s) { bearerBody(s); if (cutM) bannerAt(s - BT0.cut + SH.cut, () => bearerBody(s)); }

// ================================================================== the hosts: instanced copies of the cast's own figures, each where the record has him (army-rush-battle's crowds; clip 12's templates)
// the cavalry's swords are carried UPRIGHT in the fist (HORSE_RIDING S5, "carried upright"; the user, 2026-12-13: the riders held no sword / held it back along the arm): the template's sword is turned in its hand for the arm pose
// the copies carry it with (`uprightFor`'s way, for a sword), blade up and a little forward, so every copy shows it standing out of the fist
const SC = [1.2, .95, .05];
const swordUp = ([ax, ex, az], tilt = .22) => tpl => { const s = tpl.props.sword ?? tpl.props.weapon; if (!s) return; let o = s; while (o.parent && o.parent !== tpl.handR) o = o.parent;
  tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  const inv = tpl.handR.getWorldQuaternion(new T.Quaternion()).invert(); o.quaternion.copy(inv).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -tilt)); delete o.userData.hold;
  tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const swordArm = i => ({ armR: SC[0] + .06 * hsh(i, 72), elbowR: SC[1], armRz: SC[2] });
const armyOf = async (makers, n, { keep = [], army = {}, prep = null } = {}) => {
  const templates = await Promise.all(makers), cached = new Map();
  for (const template of templates) {
    for (const k of ['shield', 'sword', 'weapon', 'bow', 'mace']) if (template.props?.[k] && !keep.includes(k)) template.props[k].visible = false;
    template.traverse(o => { if (!o.isMesh) return; const make = m => { const floor = !!m?.userData?.surfaceFloor; if (!m?.isMeshStandardMaterial || m.transparent || m.alphaTest || (m.emissiveMap && !floor)) return m; if (!cached.has(m)) { const mat = m.clone(); mat.normalMap = null; mat.roughnessMap = null; if (floor) { mat.emissiveMap = null; mat.emissive.set(0); mat.userData.surfaceFloor = false; } cached.set(m, mat); } return cached.get(m); }; /* (a template comes to the army without the cast's floor light, as cineFigureSurface.createSurfacedArmy asks: with it no box of the figure merges over the crowd's atlas, and an army is 200-470 draws instead of about 50) */ o.material = Array.isArray(o.material) ? o.material.map(make) : make(o.material); });
    for (const o of Object.values(template.props ?? {})) if (o?.parent === template.handR || o?.parent === template.handL) { const nm = Object.keys(template.props).find(k => template.props[k] === o); if (!keep.includes(nm)) o.visible = false; }
    { const planes = []; template.traverse(o => { if (!o.isMesh || o.name || o.parent?.name === 'actingFace') return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.z - b.min.z) < 1e-4 && o.parent === template.head) planes.push(o); }); planes.forEach(o => { o.visible = false; }); }
    { let k = 0; template.traverse(o => { if (o.isMesh && o.parent?.name === 'actingFace' && o.name !== 'face:brow-1' && o.name !== 'face:brow1') { o.geometry = o.geometry.clone().translate(0, 0, ++k * .004); } }); }
    poseFigure(template, {}); prep?.(template);
  }
  const { army: a, meshes } = createSurfacedArmy(scene, createModelArmy, { n, figures: templates.map(t => () => t), weapon: null, faceSets: EXPRESSIONS, expressions: ['grim'], ...army });
  return { army: a, templates, meshes, k: templates.length };
};
const cullTo = (a, list, pad = 4) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const f of list) { if (f.x < x0) x0 = f.x; if (f.x > x1) x1 = f.x; if (f.z < z0) z0 = f.z; if (f.z > z1) z1 = f.z; }
  const any = list.length > 0, r = hypot(x1 - x0, z1 - z0) / 2 + pad;
  for (const m of a.meshes) { m.visible = any && m.count > 0; if (!any) continue; m.frustumCulled = true; (m.boundingSphere ??= new T.Sphere()).center.set((x0 + x1) / 2, F + 1.5, (z0 + z1) / 2); m.boundingSphere.radius = r + 3; }
};
// a banner is in a man's hand, always (NOTES B-06): the template holds it, so every copy does, and it goes down with the man who is cut down
const CARRY = { foot: [.5, .9, .13], horse: [.62, 1.0, .3] };
const uprightFor = ([ax, ex, az]) => tpl => { const b = tpl.props.banner; tpl.armR.rotation.set(ax, 0, az); tpl.foreR.rotation.set(ex, 0, 0); tpl.updateMatrixWorld(true);
  b.quaternion.copy(tpl.handR.getWorldQuaternion(new T.Quaternion()).invert()); delete b.userData.hold; tpl.armR.rotation.set(0, 0, 0); tpl.foreR.rotation.set(0, 0, 0); tpl.updateMatrixWorld(true); };
const withBanner = (id, make, name, o) => copy(id, make, name).then(f => { f.props.banner = sets.banner(f.handR, o); return f; });
const archer = k => copy('luArcher0', () => { const f = EC.luArcher(k); f.props.bow = Cb.bow(f.handL); f.props.bow.rotation.x = -PI / 2; const a = makeWarArrow({ length: .8 }); a.visible = true; a.position.set(-.085, 0, -.3); f.props.bow.add(a); return f; }, 'tplArcher' + k);
const mkHorse = () => { const h = EC.warhorse({ name: 'cavHorse', coat: 'white' }); h.props.tail = h.tail[0]; return h; };
const ARMS = ['shield', 'sword', 'weapon'], unitsOf = us => MEN.filter(m => us.includes(m.unit));
const U = { wallA: B.LU_WALL, archA: B.LU_ARCH, resA: [...B.LU_RES, 'luFill'], foot: B.QI_FOOT.map(u => u[0]) };
const UNS = battle.downs.filter(d => d.cause === 'unseat'), RIDERS = unitsOf(B.QI_CAV), ridden = (m, s) => battle.horseOf(m.idx, s).ridden;   // (change 2: every rider of Qi's; in the saddle while his horse is ridden; shot, cut out of the saddle (89.6-96) or got down: on foot or fallen, his horse standing or running on)
const LCAV = unitsOf(B.LU_CAV);   // (Luvale's horse: 48 riders of the Kill Zone's hidden cavalry, drawn only from the countercharge's shots)
const QI_DM = B.MARKS.qiDrums.map(([x, z], i) => ({ id: 'qiDm' + i, i, x: WX(x + 1.62), z: WZ(z), y: F, yaw: WEST }));
const LU_DM = B.MARKS.luDrums.map(([x, z], i) => ({ id: 'luDm' + i, i: 100 + i, di: i, x: WX(x - 1.0), z: WZ(z), y: groundAt(x - 1.0, z), yaw: EAST }));
const nFoot = unitsOf(U.foot), nB = nFoot.filter(m => B.isBearer(m.id)).length;
const wallA = await armyOf([copy('luShield0', () => EC.luShield(3), 'tplShieldA'), copy('luShield0', () => EC.luShield(2), 'tplShieldB')], unitsOf(U.wallA).length + 2, { keep: ARMS });
const archA = await armyOf([archer(0)], unitsOf(U.archA).length + 2, { keep: ['bow'], army: { weapon: 'bow' } });
const resA = await armyOf([copy('luSwordsman0', () => EC.luSwordsman(0), 'tplResA'), copy('luSwordsman0', () => EC.luSwordsman(1), 'tplResB'), copy('luSwordsman0', () => EC.luSwordsman(4), 'tplResC')], unitsOf(U.resA).length + LU_DM.length + 4, { keep: ARMS });
const footA = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(0), 'tplFoot0'), copy('qiSwordsman0', () => EC.qiSwordsman(3), 'tplFoot3'), copy('qiSwordsman0', () => EC.qiSwordsman(4), 'tplFoot4')], nFoot.length - nB + 3, { keep: ARMS });
const footB = await armyOf([withBanner('qiSwordsman0', () => EC.qiSwordsman(2), 'tplBearer')], nB + 1, { keep: ['shield', 'banner'], prep: uprightFor(CARRY.foot) });
const cavA = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(0), 'tplCav0'), copy('qiCavalry0', () => EC.qiCavalry(4), 'tplCav4')], RIDERS.length + 6, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const cavB = await armyOf([withBanner('qiCavalry0', () => EC.qiCavalry(1), 'tplCavBearer', { h: 3.4, below: .22 })], RIDERS.filter(m => B.isBearer(m.id)).length + 1, { keep: ['banner'], prep: uprightFor(CARRY.horse), army: { kind: 'horse', horses: [mkHorse], weapon: 'sword' } });
const drumA = await armyOf([copy('qiSwordsman0', () => EC.qiSwordsman(1), 'tplDrummer').then(f => { f.props.mallet = DR.makeMallet(f.handR, {}); return f; })], QI_DM.length, { keep: ['mallet'] });
const fallenA = await armyOf([copy('qiCavalry0', () => EC.qiCavalry(0), 'tplFallen')], RIDERS.length + 1, { keep: [] });   // the riders the arrows took out of the saddle (BATTLE-CHANGES 1) lie where the record has them
const looseA = (() => { const { army, meshes } = createSurfacedArmy(scene, createModelArmy, { n: RIDERS.length + 1, kind: 'horse', horses: [mkHorse], rider: false, weapon: null, faceSets: EXPRESSIONS }); return { army, meshes, k: 1 }; })();   // and their horses stand where they pulled up
const mkLuHorse = () => { const h = R.createRideHorse({ name: 'luHorse', coat: 'chestnut', size: SIZE }); h.props.tail = h.tail[0]; return h; };   // (Luvale's own horse: no gilt barding, which is Qi's)
const luCavA = await armyOf([0, 2, 4].map(k => copy('luSwordsman0', () => EC.luSwordsman(k), 'tplLuCav' + k)), LCAV.length + 2, { keep: ['sword', 'weapon'], prep: swordUp(SC), army: { kind: 'horse', horses: [mkLuHorse], weapon: 'sword' } });
const ARMIES = { wallA, archA, resA, luCavA, footA, footB, cavA, cavB, drumA, fallenA, looseA };
// ================================================================== B-27/B-28: the riders this clip draws as full figures (new riders are kit figures of this clip's own code), each in every shot, battle 70-97
const NEWFIGS = [], NEWHORSES = [], ARCHERS = [];
const kitFig = async (id, make, name, k) => { const f = await copy(id, make, name); if (!f.parent) scene.add(f); director.seeds.set(f, 11.3 + 1.37 * k); tipUp(f); holdUp(f); NEWFIGS.push(f); return f; };
const kitHorse = (name, qi = false) => { const h = qi ? EC.warhorse({ name, coat: 'white' }) : R.createRideHorse({ name, coat: 'chestnut', size: SIZE }); scene.add(h); NEWHORSES.push(h); return h; };
const BOWARM = { armL: [.42, -.6], elbowL: 1.0 };                                                                                                    // (horseRidingMoves.js:221, the bow carried)
const carrier = (KA, m, p, s, extra = {}) => { const st = p.at(s); m.horse.pose(st); const q = m.keys(st, { hands: 'knot', path: p, extra }); KA.carry({ ...q, ...BOWARM }); R.finishSeat(m.horse, m.rider, q); };   // (:222)
const depthOf = fig => fig.spec?.torso?.size?.[2] ?? .3;
const dustM = A.createDust(scene, { color: 0xc9b48a, max: 420, life: .8 }), clodM = A.createDust(scene, { color: 0x5e4a30, max: 160, life: .5, size: 1.1 });   // (horseRidingFilm.js:189, 218: the gallop's dust and its clods)
const dustOf = (p, from, to, amount = 1) => { for (const e of R.dustEvents(p, { from, to, amount })) { dustM.burst(e, e.n); if (e.strength > .3) clodM.burst({ ...e, strength: e.strength * 1.5, size: .22, low: .5, n: 2 }, 2); } };
for (const f of [lu[1], lu[2]]) { holdUp(f); armed(f, true); }
// ---- rise (B-28: MAGIC_VFX S17, magicVfxStory.js:75; HORSE_RIDING II `start`, horseRidingStory.js:62, its lens horseRidingMoves.js:511): one of the hidden riders sits up from his horse's neck and pushes off,
//  clods flying: of those who push off between the battle's 82.9 and 83.35 (B-27, the finder: so the shot ends by 84.2, where `leap` takes the battle up; no step back in time at the cut), the one whose `start` lens (ahead of him and out to a side, behind the wall) the record leaves clearest
const RISE = (() => { let best = null;
  for (const m of LCAV) { if (KIT_IDS.has(m.id)) continue; const tp = pushOf(m.idx); if (tp < 82.9 || tp > 83.35) continue; const h0 = battle.horseOf(m.idx, tp), h1 = battle.horseOf(m.idx, tp + 1), f = unit(h1.x - h0.x, h1.z - h0.z), r = [-f[1], f[0]], hY = 2.4;
    for (const sd of [1, -1]) { const pt = [h0.x + f[0] * 2.1 * hY + r[0] * sd * 1.61 * hY, h0.z + f[1] * 2.1 * hY + r[1] * sd * 1.61 * hY]; if (pt[0] > B.WALL_X - 1.2) continue;
      const v = clearOf(pt, tp - .8, tp + 1.2, { skip: [m.id] }); if (!best || v > best.v) best = { m, tp, f, r, sd, v }; } }
  console.info(`clip15 B-28 rise: ${best ? `${best.m.id} pushes off at ${best.tp.toFixed(2)}, the lens on his ${best.sd > 0 ? 'right' : 'left'} clear by ${best.v.toFixed(2)} m` : 'no rider'}`); return best; })();
const riseF = RISE ? lu[1] : null, riseH = RISE ? kitHorse('hRiser') : null;
const riseP = RISE ? R.ridePath(trackKeys(RISE.m.idx, 70, 97.5), { horse: riseH, groundAt: gWf, yaw0: R.headingOf(1, 0), phase: .2 }) : null, riseM = RISE ? R.createMount(riseH, riseF, put(riseF, null)) : null;
const riseHY = RISE ? R.mountMeasure(riseH, riseF).head : 2.4;
if (RISE) { KIT_IDS.add(RISE.m.id); BT0.rise = RISE.tp - .6; dustOf(riseP, RISE.tp - .2, RISE.tp + 3, 1.2); }
const riseAt = s => { if (!RISE) return; const st = riseP.at(s), lk = lurk(RISE.m.idx, s); rideCarry(riseM, st, riseP, lk ? { extra: lk } : {}); };
// ---- the two troops meet (B-27, STORY III.5's note of 2026-12-14; HORSE_RIDING act VII, COPIED from skillTests/horseRidingMoves.js 262-291 and 382-395, its solveBlow 447-475): Qi's last riders, standing in
//  reserve beyond the mud on the north, set off and ride at the north edge of Luvale's charge, lane against lane (the test's GAPS7 of cineRide.passLane, without its two outer troopers), and meet on the test's
//  frames after T7 (66, 90, 102, 118): 7a Luvale's cut on a board, the Qi rider back over his croup; 7b a Qi cut ducked; 7c a Qi cut to the body, the Luvale rider off the side; 7d Ren's arrow from 12 m, the Qi
//  rider off the side. The fallers' horses run on. Luvale's four are the record's four riders nearest the north edge at the battle's 87.5: on the record's own track until then, then eased into their lanes
const MEET = await (async () => { try {
  const h0 = 87.5, T7 = 92.0, TL = T7 - .4, LUN = ['troop0', 'yul', 'troop1', 'ren'], QIN = ['south2', 'south3', 'south4', 'south5'], ALL = [...LUN, ...QIN];
  // (B-27: the four are chosen with their lanes: for each lane, north-most first, the one of the sixteen north-most moving riders whose way into it (h0 - 0.4 to h0 + 3) the record and the riders already
  //  chosen leave clearest; a rider who leaves the record at h0 must not leave it inside a man or a horse)
  const pool = LCAV.filter(m => !KIT_IDS.has(m.id)).map(m => ({ m, h: battle.horseOf(m.idx, h0) })).filter(c => c.h.ridden && (c.h.speed ?? 0) > 4).sort((p, q) => q.h.z - p.h.z).slice(0, 24), cands = pool.slice(0, 4);
  if (cands.length < 4) throw new Error('fewer than four of Luvale\'s riders on the north edge');
  const PK = { ren: cands[0], troop1: cands[1], yul: cands[2], troop0: cands[3] };
  const MK = { troop0: ['luSwordsman0', () => EC.luSwordsman(2)], troop1: ['luSwordsman0', () => EC.luSwordsman(4)], ren: ['luArcher0', () => EC.luArcher(1)],
    south2: ['qiCavalry0', () => EC.qiCavalry(0)], south3: ['qiCavalry0', () => EC.qiCavalry(3)], south4: ['qiCavalry0', () => EC.qiCavalry(4)], south5: ['qiCavalry0', () => EC.qiCavalry(2)] };
  const F7 = { yul: lu[2] }, H7 = {}, M7 = {};
  for (const [i, n] of ALL.entries()) { if (!F7[n]) F7[n] = await kitFig(MK[n][0], MK[n][1], 'm7' + n, 20 + i); H7[n] = kitHorse('h7' + n, QIN.includes(n)); M7[n] = R.createMount(H7[n], F7[n], put(F7[n], null)); armed(F7[n], n !== 'ren'); }
  ARCHERS.push(F7.ren);
  const V7 = R.sharedSpeed(ALL.map(n => H7[n])), lane = (a, b) => R.passLane(H7[a], H7[b], { riderA: F7[a], riderB: F7[b] });
  const ORDER = ['troop0', 'south2', 'yul', 'south3', 'troop1', 'south4', 'south5', 'ren'], GAPS = [1.1, 1.23, 1.38, 1.23, 1.38, 1.23, 1.38];
  const MEETF = { troop0: 90, south2: 90, yul: 66, south3: 66, troop1: 102, south4: 102, south5: 118, ren: 118 }, DX = { troop0: 5, south2: 5, yul: 0, south3: 0, troop1: 2, south4: 2, south5: -2, ren: -2 };
  const lanesFrom = z0 => { const Z = { [ORDER[0]]: z0 }; for (let i = 0; i < GAPS.length; i++) Z[ORDER[i + 1]] = Z[ORDER[i]] + GAPS[i] * lane(ORDER[i], ORDER[i + 1]); return Z; };
  const entryX = (n, XC) => XC + DX[n] - V7 * (MEETF[n] * F_ + .4);
  const XCfor = (Z, pk = PK) => { for (let XC = 30; XC < 130; XC += 2) if (LUN.every(n => hypot(entryX(n, XC) - pk[n].h.x, Z[n] - pk[n].h.z) / (TL - h0) <= V7 * 1.12)) return XC; return 130; };
  const XQoff = 48, phaseOf = n => (ALL.indexOf(n) * .37 + .11) % 1;
  // Luvale's: the record's track to h0, a Hermite curve from his way there into his lane by T7 - 0.4, then the test's straight run at V7 (a shift (dz, dx) of the solve comes in with the curve)
  const luKeys = (n, XC, Z, dz = 0, dx = 0, pk = PK[n]) => { const idx = pk.m.idx, keys = trackKeys(idx, 70, h0, { dt: .25 }), a = battle.horseOf(idx, h0 - .1), b = battle.horseOf(idx, h0 + .1), v0 = [(b.x - a.x) / .2, (b.z - a.z) / .2], P0 = [pk.h.x, pk.h.z];
    const x1 = entryX(n, XC), P1 = [x1, Z[n]], v1 = [V7, 0], D = TL - h0;
    for (let s = h0 + .25; s < TL - 1e-6; s += .25) { const u = (s - h0) / D, h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2, w = ease(u);
      keys.push([+s.toFixed(3), WX(h00 * P0[0] + h10 * D * v0[0] + h01 * P1[0] + h11 * D * v1[0]) + dx * w, WZ(h00 * P0[1] + h10 * D * v0[1] + h01 * P1[1] + h11 * D * v1[1]) + dz * w]); }
    for (let s = TL; s <= 98.5 + 1e-6; s += .25) keys.push([+s.toFixed(3), WX(x1 + V7 * (s - TL)) + dx, WZ(Z[n]) + dz]);
    return keys; };
  // Qi's: standing abreast XQoff m beyond the meeting, facing west, until each sets off (2.4 s to V7) so as to meet his man on the test's frame
  const qKeys = (n, XC, Z, dz = 0, dx = 0) => { const tm = T7 + MEETF[n] * F_, xm = XC + DX[n], XQ = XC + XQoff, tgo = tm - 1.2 - (XQ - xm) / V7, keys = [[70, WX(XQ) + dx, WZ(Z[n]) + dz, { stop: true }], [+tgo.toFixed(3), WX(XQ) + dx, WZ(Z[n]) + dz, { stop: true }]];
    let x = XQ; for (let s = tgo; s < 98.5; s += .1) { x -= V7 * sm(tgo, tgo + 2.4, s + .05) * .1; if (s + .1 > tgo + .15) keys.push([+(s + .1).toFixed(3), WX(x) + dx, WZ(Z[n]) + dz]); } return keys; };
  const pathOf = (n, XC, Z, dz = 0, dx = 0, pk = PK[n]) => R.ridePath(QIN.includes(n) ? qKeys(n, XC, Z, dz, dx) : luKeys(n, XC, Z, dz, dx, pk), { horse: H7[n], groundAt: gRide, yaw0: R.headingOf(QIN.includes(n) ? -1 : 1, 0), phase: phaseOf(n) });
  const skipOf = pk => LUN.map(n => pk[n].m.id), track = p => s => { const q = p.sample(s); return [q.x - OX, q.z - OZ]; };
  const clearPath = (n, p, pk = PK) => clearOf(track(p), QIN.includes(n) ? 70 : h0, 97, { skip: skipOf(pk), alive: true });
  const sep = (p, q, s0, s1) => { let w = 9; for (let s = s0; s <= s1 + 1e-6; s += .1) { const a = p.sample(s), b = q.sample(s); w = min(w, hypot(a.x - b.x, a.z - b.z) - 1.5); } return w; };
  const choose = (Z, XC) => { const ev = {};
    for (const n of LUN) ev[n] = pool.map(c => { const p = pathOf(n, XC, Z, 0, 0, c); return { c, p, v: clearOf(track(p), h0 - .4, h0 + 3, { skip: [c.m.id], alive: true }) }; }).sort((p, q) => q.v - p.v).slice(0, 5);
    let got = null;   // (the best four together: each one's way in, and the four ways kept 1.5 m apart to the meeting)
    for (const a of ev.ren) for (const b of ev.troop1) for (const c of ev.yul) for (const d of ev.troop0) { const set = [a, b, c, d]; if (new Set(set.map(e => e.c)).size < 4) continue;
      let v = min(...set.map(e => e.v)); if (got && v <= got.v) continue;
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) v = min(v, sep(set[i].p, set[j].p, h0, T7 + 1));
      if (!got || v > got.v) got = { v, pk: { ren: a.c, troop1: b.c, yul: c.c, troop0: d.c } }; }
    return got.pk; };
  let best = null;
  for (const z0 of [29, 32, 35, 38]) { const Z = lanesFrom(z0); let XC = XCfor(Z), pk = choose(Z, XC); const XC2 = XCfor(Z, pk); if (XC2 !== XC) { XC = XC2; pk = choose(Z, XC); }
    const P = Object.fromEntries(ALL.map(n => [n, pathOf(n, XC, Z, 0, 0, pk[n] ?? PK[n])])), v = min(...ALL.map(n => clearPath(n, P[n], pk)));
    if (!best || v > best.v) best = { z0, Z, XC, P, v, pk }; if (v >= .3) break; }
  Object.assign(PK, best.pk); for (const n of LUN) KIT_IDS.add(PK[n].m.id); const skip = skipOf(PK);
  console.info('clip15 B-27 meet riders', LUN.map(n => `${n} ${PK[n].m.id}`).join(', '), 'clear', best.v.toFixed(2));
  const { Z, XC } = best, P7 = best.P, mk = n => (dz, dx) => pathOf(n, XC, Z, dz, dx);
  const lane2 = (a, b) => R.passLane(a.horse, b.horse, { riderA: a.rider, riderB: b.rider });
  /** solveBlow, COPIED from horseRidingMoves.js 447-475: the blade held out and ridden into him; on the frame of the blow the other's line is moved along their way until the blade is 0-3 cm past the board's face
   *  (3-7 cm in a body) and across it until what is struck is two thirds of the way along the blade, never inside cineRide.passLane */
  function solveBlow({ atk, def, on = 'board', near }) {
    const want = on === 'board' ? .015 : .05, ok = on === 'board' ? [0, .03] : [.03, .07], aF = atk.m.rider, dF = def.m.rider, tc = frameAt(near);
    let out = [.985, .03, .17], dz = 0, dx = 0, res = null, held = false;
    const least = lane2(atk.m, def.m), A00 = atk.p.sample(tc), D00 = def.mk(0, 0).sample(tc), RX = cos(A00.yaw), RZ = -sin(A00.yaw), lane0 = (D00.x - A00.x) * RX + (D00.z - A00.z) * RZ;
    const body = { lean: .08, twist: .12, tilt: -.04 }, guardKeys = on === 'board' ? BRACE : {}, make = () => hrCutPoses(aF, out, body, on === 'board' ? [.5, .55, -.66] : null);
    let poses = make();
    for (let n = 0; n < 16; n++) {
      const dp = def.mk(dz, dx);
      def.m.ride(dp.at(tc), { path: dp, ...def.o(tc), extra: guardKeys }); dF.updateMatrixWorld(true);
      atk.m.ride(atk.p.at(tc), { path: atk.p, ...atk.o, extra: poses.hit }); aF.updateMatrixWorld(true);
      const A0 = atk.p.sample(tc), fx = -sin(A0.yaw), fz = -cos(A0.yaw), rx = cos(A0.yaw), rz = -sin(A0.yaw);
      const len = aF.props.tip.position.y, mid = aF.props.weapon.localToWorld(V(0, len * .66, 0));
      const target = on === 'board' ? dF.props.shield.localToWorld(V(0, -(dF.props.shield.userData.face ?? .185), 0)) : dF.chest.localToWorld(V(0, .28, -(dF.spec?.torso?.size?.[2] ?? .3) / 2));
      const c = SF.contact(aF, dF, on === 'board' ? { on: 'board' } : { hands: false, parts: ['chest'] });
      const side = (target.x - mid.x) * rx + (target.z - mid.z) * rz, fore = (target.x - mid.x) * fx + (target.z - mid.z) * fz, high = target.y - mid.y;
      res = { tc, defPath: dp, poses, depth: c.depth, over: c.over ?? true, point: (c.point ?? mid).clone(), u: c.u, moved: [dz, dx], high };
      if (abs(side) < (held ? .14 : .05) && abs(high) < .06 && c.depth >= ok[0] && c.depth <= ok[1] && (c.over ?? true)) break;
      if (abs(high) >= .06 && n < 9) { out = [out[0], out[1] + high / 1.5, out[2]]; poses = make(); continue; }
      const along = (c.over ?? true) && Number.isFinite(c.depth) && c.depth > -.3 ? c.depth - want : -(fore + want);
      dz += -side * rz + along * fz; dx += -side * rx + along * fx;
      const lat = lane0 + dz * RZ + dx * RX; if (lat < least) { const deficit = least - lat; dz += deficit * RZ; dx += deficit * RX; held = true; if (body.tilt > -.7) { body.tilt = max(-.7, body.tilt - deficit * .9); body.lean = min(.3, body.lean + deficit * .2); poses = make(); } }
    }
    { const a = atk.p.sample(tc), d = res.defPath.sample(tc); res.lane = +abs((d.x - a.x) * cos(a.yaw) - (d.z - a.z) * sin(a.yaw)).toFixed(3); res.least = +least.toFixed(3); }
    return res; }
  // 1. Luvale's cut on a board: the Qi rider goes back over his croup (unseat 'back', side -1)
  const onA = F7.south3.props.shield ? 'board' : 'body';
  const blow7a = solveBlow({ atk: { m: M7.yul, p: P7.yul, o: { hands: 'left' } }, def: { m: M7.south3, mk: mk('south3'), o: () => ({ hands: 'none' }) }, on: onA, near: T7 + 66 * F_ });
  P7.south3 = blow7a.defPath; const cut7a = hrCutAt(F7.yul, blow7a.poses, blow7a.tc), guard7a = onA === 'board' ? guardAt(blow7a.tc, 20) : () => ({});
  const fall7a = R.unseat(H7.south3, F7.south3, P7.south3, { at: blow7a.tc, kind: 'back', side: -1, groundAt: gWf, seat: { hands: 'none', extra: guard7a(blow7a.tc) } });
  // 2. a Qi cut ducked: the Luvale rider goes down beside his horse's neck and the blade passes over him (aimed at his head as he sat)
  const TD7 = T7 + 90 * F_, cutS2 = (() => { M7.troop0.ride(P7.troop0.at(TD7), { path: P7.troop0 }); const st = P7.south2.at(TD7); M7.south2.ride(st, { hands: 'none', path: P7.south2 }); const head = F7.troop0.head.localToWorld(V(0, .35, 0)); return hrCutPoses(F7.south2, towardOf(F7.south2, st, head), { lean: .08, twist: .12, tilt: -.04 }); })();
  const swing7b = hrCutAt(F7.south2, cutS2, TD7), duck7b = s => sm(TD7 - 9 * F_, TD7 - 3 * F_, s) * (1 - sm(TD7 + 4 * F_, TD7 + 14 * F_, s));
  // 3. a Qi cut that reaches a Luvale rider's body: he slumps and comes off the far side
  const blow7c = solveBlow({ atk: { m: M7.south4, p: P7.south4, o: { hands: 'none' } }, def: { m: M7.troop1, mk: mk('troop1'), o: () => ({ hands: 'reins' }) }, on: 'body', near: T7 + 102 * F_ });
  P7.troop1 = blow7c.defPath; const cut7c = hrCutAt(F7.south4, blow7c.poses, blow7c.tc);
  const fall7c = R.unseat(H7.troop1, F7.troop1, P7.troop1, { at: blow7c.tc, kind: 'side', side: -1, groundAt: gWf });
  // 4. Ren's arrow, from 12 m, into the Qi rider who comes at him: off his horse before they meet
  const KR7 = AR.createArcher(F7.ren, { hand: 'L', root: scene, cant: 46 * PI / 180, pose: q => M7.ren.put(q) });
  const REL7 = AR.releaseAt(T7 + 100 * F_), S5 = F7.south5;
  const ren7Body = s => { const st = P7.ren.at(s); H7.ren.pose(st); return M7.ren.keys(st, { hands: 'none', steady: sm(REL7 - 30 * F_, REL7 - 20 * F_, s) * (1 - sm(REL7 + 4 * F_, REL7 + 14 * F_, s)), path: P7.ren, extra: { twist: .5 } }); };
  let fall7d = null;
  const s5at = s => { const st = P7.south5.at(s); if (fall7d && s >= fall7d.at) { H7.south5.pose(st); const q = laidFall(fall7d(s), s); M7.south5.put(q); R.finishFall(S5, q); restOn(S5, gWf, { lying: lyingBy(q, s, FPS) }); } else rideCarry(M7.south5, st, P7.south5, { hands: 'none', extra: { armL: GUARD.armL.map(x => x * .5), elbowL: 1.0 } }); };
  const seq7 = KR7.shots([{ release: REL7, speed: 52 + V7 * .9, target: s => (s5at(s), S5.chest.localToWorld(V(-.04, .28, -depthOf(S5) / 2 - .03))), stick: { ...AR.bodyBox(S5, 'chest', { armour: .03 }), poseAt: s => s5at(s), sink: .1 }, bodyAt: ren7Body, sink: .14, waiting: 1, then: 'hold', beats: { take: false, set: 6, hold: 10 }, name: 'clip15 VII: Ren, into the rider who comes at him' }]);
  AR.solveShots([seq7]);
  const TH7 = frameAt(seq7.list[0].flight.hit + F_ * .49);
  s5at(TH7); fall7d = R.unseat(H7.south5, S5, P7.south5, { at: TH7, kind: 'side', side: 1, groundAt: gWf, seat: { hands: 'none' } });
  for (const n of ALL) dustOf(P7[n], QIN.includes(n) ? T7 - 5 : h0, 97.5, .9);
  const fallerAt = (m, p, fall, s, o) => { const st = p.at(s); if (s < fall.at) { rideCarry(m, st, p, o); return; } m.horse.pose(st); const q = laidFall(fall(s), s); m.put(q); R.finishFall(m.rider, q); m.rider.updateMatrixWorld(true); restOn(m.rider, gWf, { lying: lyingBy(q, s, FPS) }); clearProps(m.rider); };   // (B-38: laid as he rests, BODY_ACTING's `lain` and `grounded`: rest.js. B-39: lifted in the air too, as clip 14 does: the sweep had m7south5 38 cm in the ground at 59.8 as he came down)   // (B-27, the scout: a fallen man's board kept out of the mud)
  function at(s) {
    { const st = P7.yul.at(s), lk = lurk(PK.yul.m.idx, s); M7.yul.ride(st, { hands: 'left', path: P7.yul, extra: lk ? { ...cut7a(s), ...lk } : cut7a(s) }); }
    fallerAt(M7.south3, P7.south3, fall7a, s, { hands: 'none', extra: guard7a(s) });
    { const st = P7.troop0.at(s), lk = lurk(PK.troop0.m.idx, s); rideCarry(M7.troop0, st, P7.troop0, { extra: lk ?? R.duckKeys(duck7b(s), -1) }); }
    { const st = P7.south2.at(s); M7.south2.ride(st, { hands: 'none', path: P7.south2, extra: swing7b(s) }); }
    fallerAt(M7.troop1, P7.troop1, fall7c, s, { extra: lurk(PK.troop1.m.idx, s) ?? {} });
    { const st = P7.south4.at(s); M7.south4.ride(st, { hands: 'none', path: P7.south4, extra: cut7c(s) }); }
    s5at(s);
    if (s >= REL7 - 1.6 && s <= REL7 + 1.5) seq7.at(s, ren7Body(s)); else { carrier(KR7, M7.ren, P7.ren, s, lurk(PK.ren.m.idx, s) ?? {}); if (s > REL7) seq7.arrowsAt(s); else seq7.hideArrows(); }
  }
  // the record's room round each lane (clearOf: metres beyond 0.8 m of a man and 1.5 m of a horse), and the kit's own nearest two (the pairs pass by design at their lane)
  const clr = ALL.map(n => [n, worstAt(s => { const q = P7[n].sample(s); return [q.x - OX, q.z - OZ]; }, QIN.includes(n) ? 70 : h0, 97, skip)]); let kk = 9, kkp = null;
  for (let i = 0; i < ALL.length; i++) for (let j = i + 1; j < ALL.length; j++) for (let s = h0; s <= 97; s += .1) { const a = P7[ALL[i]].sample(s), b = P7[ALL[j]].sample(s), d = hypot(a.x - b.x, a.z - b.z); if (d < kk) { kk = d; kkp = [ALL[i], ALL[j], +s.toFixed(1)]; } }
  BT0.wheel = T7 - .3; BT0.meet = blow7a.tc - 1.8; BT0.clash = blow7a.tc + .15; BT0.struck = BT0.clash + (SH.struck - SH.clash);   // (B-27, the lead: meet, clash and struck one run of the battle)
  console.info('clip15 B-27 meet clear', JSON.stringify(clr));
  console.info('clip15 B-27 meet', JSON.stringify({ T7, XC, z0: best.z0, Z: Object.fromEntries(Object.entries(Z).map(([k, v]) => [k, +v.toFixed(2)])), V7: +V7.toFixed(2), onA, lanes: { a: blow7a.lane, aLeast: blow7a.least, c: blow7c.lane, cLeast: blow7c.least }, TH7: +TH7.toFixed(2), recordClear: clr, kitNearest: [+kk.toFixed(2), kkp], picks: LUN.map(n => [n, PK[n].m.id]) }));
  return { T7, XC, Z, P7, H7, F7, M7, PK, at, blow7a, blow7c, TD7, TH7, REL7, V7, fall7a, fall7c, fall7d };
} catch (e) { console.error('clip15 B-27 meet FAILED: ' + e.message + ' ' + (e.stack ?? '').split('\n')[1]); return null; } })();
// ---- B-27: a mounted archer of Luvale's rides along Qi's flank and looses at the gallop (HORSE_RIDING act IV `to the side`, horseRidingMoves.js 204-226): g2, the third of the gasping three, is struck where he
//  stands and goes down (ARCHERY's struck man, above). The archer is the record's rider of Luvale's south edge who passes 9-14 m north of him with him on his bow side, near the battle's 94
let DRAW_LENS = null;
const REN2 = await (async () => { try {
  const g = GSPOT.ms[2], cs = [];
  // (2026-12-15, the cut rule (VANISH.md): the record looses this arrow at 92.2, in the meeting's own seconds, and no rider of Luvale passes the gasping three after the
  //  struck shot ends (96.9; the probe, 97.4-103: none), so the cut struck -> draw steps back 5.7 s. A cut that steps back goes to another place: the draw lens looks
  //  away from the battle's middle (the mean of every man the record has up at 92), where struck's lens saw men 5-26 m off, and a lens that looks within 45 degrees of it scores 30 worse)
  const MID = (() => { let x = 0, z = 0, n = 0; for (const m of MEN) { const q = battle.state(m.idx, 92); if (q.hidden || q.dead > 0) continue; x += q.x; z += q.z; n++; } return [WX(x / n), WZ(z / n)]; })();
  const overField = (subj, side, dist, ahead) => { const o = travelCam(subj, { side, dist, height: 1.7, lookUp: 2.1, fov: 36, ahead, aim: 1, ground: F, from: SH.draw, gain: 0 })(SH.draw + .9), lx = o.look.x - o.pos.x, lz = o.look.z - o.pos.z, fx = MID[0] - o.pos.x, fz = MID[1] - o.pos.z;
    return (lx * fx + lz * fz) / (hypot(lx, lz) * hypot(fx, fz) || 1) > cos(PI / 4) ? 30 : 0; };
  for (const m of LCAV) { if (KIT_IDS.has(m.id)) continue;
    for (let s = 92.4; s <= 96.2; s += .1) { const h = battle.horseOf(m.idx, s); if (!h.ridden || (h.speed ?? 0) < 4.5) continue; const f = [-sin(h.yaw), -cos(h.yaw)], lf = [-cos(h.yaw), sin(h.yaw)], dx = g[0] - h.x, dz = g[1] - h.z, d = hypot(dx, dz), side = (dx * lf[0] + dz * lf[1]) / d, al = dx * f[0] + dz * f[1];
      if (d >= 9 && d <= 14.5 && side > .75 && al > -1.5 && al < 5) { let near = 9; for (let q = s - 1.8; q <= s + .4; q += .2) { const hh = battle.horseOf(m.idx, q); for (const o of MEN) { if (o === m) continue; const oh = o.kind === 'horse' ? battle.horseOf(o.idx, q) : null, p = oh ?? whereOf(o, q); near = min(near, hypot(p.x - hh.x, p.z - hh.z) - (oh ? 1.5 : .8)); } }
        cs.push({ m, s, d, near, sc: abs(d - 12) + .4 * abs(s - 94.2) + (near < 2 ? (2 - near) * 3 : 0) }); break; } } }   // (B-27, the lead: a neighbour's blade stood between the lens and the bow)
  cs.sort((p, q) => p.sc - q.sc);
  // (B-27, the lead, 23:30: of the twelve likeliest, the rider and the side of him (the test's draw3 lens, 2.3-3.6 m out) that leave his draw lens nobody close: a neighbour's blade or horse stood in it)
  for (const cd of cs.slice(0, 12)) { const s0 = cd.s - 1.1, sAt = t => s0 + (t - SH.draw), subj = t => { const h = battle.horseOf(cd.m.idx, sAt(t)); return { x: WX(h.x), z: WZ(h.z) }; }, h0 = subj(SH.draw), T = framesOf(SH.draw, SH.felled, sAt, [cd.m.id], [h0.x, h0.z], 28);
    for (const [side, dist, ahead] of [[-1, 2.3, 4.4], [1, 2.3, 4.4], [-1, 3.0, 4.0], [1, 3.0, 4.0], [-1, 3.6, 3.4], [1, 3.6, 3.4], [-1, 4.2, 2.6], [1, 4.2, 2.6]]) { const rm = viewRoom(T, travelCam(subj, { side, dist, height: 1.7, lookUp: 2.1, fov: 36, ahead, aim: 1, ground: F, from: SH.draw, gain: 0 }), { ks: [.2, .4, .6, .8], rHorse: 2.0, rLine: 1.3 }), pf = overField(subj, side, dist, ahead), sc = (rm.w >= 0 ? -100 : -10 * rm.w) + cd.sc + pf;
      if (!DRAW_LENS || sc < DRAW_LENS.sc) DRAW_LENS = { c: cd, side, dist, ahead, w: rm.w, who: rm.who, sc, pf }; } }
  const c = DRAW_LENS?.c ?? cs[0]; if (!c) throw new Error('no rider of Luvale passes the gasping three at 9-14 m');
  console.info(`clip15 B-27 flank archer's lens: ${c.m.id}, side ${DRAW_LENS?.side} ${DRAW_LENS?.dist} m out ${DRAW_LENS?.ahead} m ahead, what it sees close ${DRAW_LENS?.w.toFixed(2)} ${DRAW_LENS?.who} (of ${min(12, cs.length)}), ${DRAW_LENS?.pf ? 'LOOKS OVER the battle\'s middle' : 'looks away from the battle\'s middle'}`);
  KIT_IDS.add(c.m.id);
  const f = await kitFig('luArcher0', () => EC.luArcher(2), 'luRen2', 9), h = kitHorse('hRen2'), m = R.createMount(h, f, put(f, null)); armed(f, false); ARCHERS.push(f);
  const PR = R.ridePath(trackKeys(c.m.idx, 70, 97.5), { horse: h, groundAt: gWf, yaw0: R.headingOf(1, 0), phase: .6 });
  const KA = AR.createArcher(f, { hand: 'L', root: scene, cant: 46 * PI / 180, pose: q => m.put(q) });
  const REL = AR.releaseAt(c.s - .2), AIM = [REL - 22 * F_, REL];
  const steady = s => sm(AIM[0] - 12 * F_, AIM[0] - 2 * F_, s) * (1 - sm(AIM[1] + 4 * F_, AIM[1] + 14 * F_, s));
  const body = s => { const st = PR.at(s); h.pose(st); return m.keys(st, { hands: 'none', steady: steady(s), path: PR, extra: { twist: .5 } }); };
  const g2 = trio[2], target = s => { gaspOne(2, s); g2.updateMatrixWorld(true); return g2.chest.localToWorld(V(.03, .3, -depthOf(g2) / 2 - .03)); };
  const st0 = PR.at(REL), to0 = target(c.s);
  const seq = KA.shots([{ release: REL, speed: R.looseSpeed(st0, [st0.x, 0, st0.z], to0.toArray()), target, stick: { ...AR.bodyBox(g2, 'chest', { armour: .03 }), poseAt: s => gaspOne(2, s), sink: .1 }, bodyAt: body, sink: .14, waiting: 0, beats: { take: false, set: 6, hold: 12 }, name: 'clip15: the flank archer, into the spent swordsman' }]);
  AR.solveShots([seq]);
  const fl = seq.list[0].flight, TH = frameAt(fl.hit + .49 * F_); G2.hit = { t: TH, dir: unit(fl.to.x - fl.from.x, fl.to.z - fl.from.z), w: 1.2, side: -.4 };
  BT0.draw = REL - .9; BT0.felled = TH - .35;   /* (B-27, the lead: the draw, the loose and the arrow leaving all in draw, as the test's drawn) */
  console.info(`clip15 B-27 flank archer: ${c.m.id} (nobody within ${c.near.toFixed(2)} m) looses at ${REL.toFixed(2)} from ${c.d.toFixed(1)} m; the arrow in g2 at ${TH.toFixed(2)}`);
  return { c, f, h, m, PR, KA, seq, REL, TH, body, Hr: R.mountMeasure(h, f), at: s => { if (s >= REL - 1.6 && s <= REL + 1.5) seq.at(s, body(s)); else { carrier(KA, m, PR, s, lurk(c.m.idx, s) ?? {}); if (s > REL) seq.arrowsAt(s); else seq.hideArrows(); } } };
} catch (e) { console.error('clip15 B-27 flank archer FAILED: ' + e.message + ' ' + (e.stack ?? '').split('\n')[1]); return null; } })();
// every rider's stride, integrated once over the record (army-rush-battle's crowds)
const PH0 = 69.5, PH = new Map([...RIDERS, ...LCAV, ...B.LEADERS.map(id => battle.men.find(m => m.unit === id))].map(m => { const n = round((97 - PH0) * FPS) + 1, a = new Float32Array(n); let p = hsh(m.idx, 5) * 6.28; for (let f = 0; f < n; f++) { const sp = battle.state(m.idx, PH0 + f * F_).speed; if (sp > .3) p += 2 * PI * F_ / R.strideTime(max(.6, sp), SIZE); a[f] = p; } return [m.idx, a]; }));
const phAt = (i, s) => { const a = PH.get(i), fr = clamp((s - PH0) * FPS, 0, a.length - 1), f0 = floor(fr), f1 = min(a.length - 1, f0 + 1); return a[f0] + (a[f1] - a[f0]) * (fr - f0); };
const breath = (i, t, a = 1) => a * .012 * sin(t * (1.9 + .5 * hsh(i, 7)) + hsh(i, 8) * 6);
const glance = (i, t, a = .16) => a * sin(t * (.21 + .22 * hsh(i, 3)) + hsh(i, 4) * 6) * (.4 + .6 * hsh(i, 5));
// a horse that stands shifts and stamps now and then; a horse bogged in the mud with swordsmen coming past it works its legs and gets nowhere (I15-5)
const horseLife = (i, t, mud = 0) => { const per = 4.5 + 6 * hsh(i, 11), tt = t + hsh(i, 12) * per, u = (tt % per) / per, w = .1, burst = u < w ? sin(PI * u / w) : 0; return { phase: hsh(i, 13) * 6 + floor(tt / per) * 1.7 + (u < w ? u / w * PI : PI) + mud * t * (7 + 3 * hsh(i, 14)), stride: .035 + .2 * burst + mud * (.3 + .12 * sin(t * 3.1 + i)) }; };
// the reserve goes over the mounds, not through them: a copy that runs between the mound's two faces is carried over on an arc with his legs tucked (I15-2)
const overMound = (e, st) => { if (st.speed < 2 || st.x < -25.3 || st.x > -19.7 || groundAt(-22.5, st.z) < F + .5) return false; const u = (st.x + 25.3) / 5.6; e.y = F + 1.4 * sin(PI * u) ** .8; e.crouch = .4 * sin(PI * u); e.stride = min(e.stride ?? 0, .5); return true; };
let SPREAD = null; const SPREADS = {};   // (B-27: a shot's own constant steps for the men it shows: SPREADS.trudge)
// (2026-12-15, the vanish guard (VANISH.md, clip 15 addendum): the shared record shoves a foot man out of a horse's way, or the wall's men aside as it opens, by up to 0.73 m in ONE frame (22 m/s;
//  battle 83.6-88.5 alone has 138 such steps: luW, luFill, and Qi's foot as Luvale's horse goes through). The pop-in finder, and the eye, lose such a man: he is gone from one place and is
//  somewhere else. So every foot copy of the crowds (every list that goes through entry) stands at the record's places averaged over 0.4 s (a triangle over 13 frames). A steady walk or run is
//  drawn where the record has it, and a shove is spread over 0.4 s: at most 0.15 of it in a frame, so 0.09 m of a 0.6 m one. The samples are cached by record frame, so playing in order costs one lookup a man a frame.)
const EASE = new Map(), recAt = (idx, f) => { const key = idx * 1e5 + f; let v = EASE.get(key); if (!v) { const q = battle.state(idx, f / 30); v = [q.x, q.z]; if (EASE.size > 300000) EASE.clear(); EASE.set(key, v); } return v; };
const easeF = (idx, f) => { let x = 0, z = 0; for (let k = -6; k <= 6; k++) { const w = 7 - abs(k), v = recAt(idx, f + k); x += w * v[0]; z += w * v[1]; } return [x / 49, z / 49]; };
const eased = (idx, s) => { const g = s * 30, f = floor(g + 1e-6), u = g - f, p = easeF(idx, f); if (u < 1e-4) return p; const q = easeF(idx, f + 1); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
const entry = (st, s, k) => { const o = SPREAD?.off.get(st.id), u = o ? clamp((s - SPREAD.a) / (SPREAD.b - SPREAD.a)) : 0, [ex, ez] = eased(st.idx, s), x = o ? ex + o[0] + (o[2] - o[0]) * u : ex, z = o ? ez + o[1] + (o[3] - o[1]) * u : ez, e = AB.copyPose({ ...st, x: WX(x), z: WZ(z) }, { i: st.idx, t: s }); e.key = st.id; e.template = st.idx % ARMIES[k].k; e.y = groundAt(x, z); return e; };
const up = st => !(st.dead > 0), idle = st => up(st) && st.speed < .3 && !st.fighting && !(st.attack > 0) && !(st.startle && st.startle.k > .05);   // (a man the record startles keeps its answer: P3)
const TW = {
  wallA: (e, st, s) => { if (idle(st)) Object.assign(e, { armL: 1.12 + breath(st.idx, s, 2), elbowL: 1.1, armR: -.28, elbowR: .85, crouch: .3 + breath(st.idx, s, 1.5), lean: .16, guard: 0 }); if (up(st)) e.expr = st.speed > 1 || st.fighting ? 'fierce' : hsh(st.idx, 2) < .5 ? 'grim' : 'stern'; },
  archA: (e, st, s) => { const d = up(st) ? drawOf(st.id, s) : 0; if (d > .02) Object.assign(e, { draw: d, guard: 0 }); else if (idle(st)) Object.assign(e, { armL: .5 + breath(st.idx, s, 2), elbowL: .3, armR: .2, elbowR: .75 + breath(st.idx, s, 3), draw: 0 }); if (up(st)) e.expr = 'stern'; },
  resA: (e, st, s, t, name) => { if (!up(st)) return; const hid = s < B.PT.leap + .9 && st.speed < .3 && !st.fighting, rise = name === 'res' ? sm(E.RISE + .5 * hsh(st.idx, 6), E.RISE + .5 + .5 * hsh(st.idx, 6), t) : s > B.PT.drumLu ? 1 : 0;
    if (hid) Object.assign(e, { crouch: .82 - .34 * rise + breath(st.idx, s, 1.5), lean: .22 - .08 * rise, headPitch: -.16 * rise, headYaw: glance(st.idx, s, .3) * (1 - rise), guard: 0, armR: .2, elbowR: .7 }); else if (!overMound(e, st) && st.speed > 4 && !st.fighting) e.lean = (e.lean ?? 0) + .16;
    e.expr = hid && !rise ? (hsh(st.idx, 2) < .5 ? 'grim' : 'stern') : 'fierce'; },
  foot: (e, st, s) => { if (!up(st)) return; const flee = st.speed > 3.2 && cos(st.yaw - EAST) > .3, startled = st.startle && st.startle.k > .05, spent = s > B.PT.drum3 - 1 && s < B.PT.drumLu + .4 ? B.spentOf(st.id, s) : null;
    // (change 2, P4: Qi spent by spirit at the third drum, by the record's one rule spentOf: each man his own breath; the leaners on a knee or a board, eyes on the ground; the walkers heads down; a startled man keeps the record's answer)
    if (spent && !flee && !st.fighting && !(st.attack > 0)) { const hv = sin(spent.gasp);
      if (startled) e.lean = (e.lean ?? 0) + .05 * hv;
      else if (spent.lean && st.speed < .3) Object.assign(e, { lean: (e.lean ?? 0) + .3 + .05 * hv, crouch: max(e.crouch ?? 0, .2), headPitch: .34 + .05 * hv, guard: 0 });
      else if (st.speed < .3) Object.assign(e, { lean: (e.lean ?? 0) + .1 + .08 * spent.k + .04 * hv, headPitch: .1 + .1 * spent.k + .05 * hv, headYaw: glance(st.idx, s, .3) });
      else Object.assign(e, { lean: (e.lean ?? 0) + .14 + .04 * hv, headPitch: .22 + .04 * hv }); }
    else if (idle(st)) { const g = sin(s * (5.4 + hsh(st.idx, 9)) + st.idx) * .5 + .5; Object.assign(e, { lean: (e.lean ?? 0) + .12 + .05 * g, headPitch: .14 - .1 * g + .1 * hsh(st.idx, 4), headYaw: glance(st.idx, s, .5) }); }
    else if (!flee && !st.fighting && st.speed < 2.6 && !startled) Object.assign(e, { lean: (e.lean ?? 0) + .1, headPitch: .18 });          // (the third push comes on at a walk, heads down)
    else if (flee) { e.lean = (e.lean ?? 0) + .14; if (hsh(st.idx, 21) < .3) e.headYaw = 1.1 * max(0, sin(s * 1.7 + st.idx)) * (hsh(st.idx, 22) < .5 ? 1 : -1); }
    e.expr = startled && st.expr ? st.expr : flee ? 'fear' : st.fighting ? 'fierce' : spent ? (hsh(st.idx, 2) < .5 ? 'pain' : 'fear') : 'stern'; },
};
const bannerArm = (e, st, s, c) => { if (up(st)) Object.assign(e, { armR: c[0] + .028 * sin(s * (1.1 + hsh(st.idx, 9)) + st.idx), elbowR: c[1], armRz: c[2] + .02 * sin(s * (.8 + hsh(st.idx, 10)) + st.idx * 2), attack: 0 }); };
const sinkAt = (x, z) => (x > -11.4 && x < 29.6 ? .22 : 0);      // (the mud: a horse in it is sunk to the knee, as clip 14 has it)
/** A bogged horse's own act at s (change 2, P2: the record's bogAct, each rider his own: rear, plunge, lash, shy at Luvale's drum, refuse; between them it stands and blows): its rear (radians, on its hinds), its legs' work, a swing of its quarters. */
const bogPose = (m, s, mud) => { const a = B.bogAct(m.id, s), life = horseLife(m.idx, s, a ? 0 : mud); if (!a) return { life, rear: 0, yaw: 0 }; const { k, u } = a;
  if (a.act === 'rear') return { life: { ...life, stride: .12 * k }, rear: .62 * k, yaw: 0 };
  if (a.act === 'plunge') return { life: { phase: life.phase + 7 * u, stride: .2 + .35 * k }, rear: .32 * k * abs(sin(2 * PI * u)), yaw: 0 };
  if (a.act === 'shy') return { life: { ...life, stride: .22 * k }, rear: .3 * k, yaw: .25 * k * sin(PI * u) };
  if (a.act === 'refuse') return { life: { phase: life.phase + 4 * u, stride: .3 * k }, rear: .1 * k, yaw: .4 * k * sin(PI * u) };
  return { life: { phase: life.phase + 5 * u, stride: .3 * k }, rear: .06 * k, yaw: 0 }; };   // (lash: spurred and whipped, it heaves and gets nowhere)
const rider = (m, s, name, st = battle.state(m.idx, s)) => { const mv = st.speed > .6, e = { ...AB.copyPose({ ...st, x: WX(st.x), z: WZ(st.z) }, { i: m.idx, t: s }), y: F - sinkAt(st.x, st.z), key: m.id, template: 0, expr: mv ? 'fear' : 'stern' };
  if (mv) return { ...e, phase: phAt(m.idx, s), stride: clamp(st.speed / 10), gallop: clamp((st.speed - 6) / 6), lean: .1 };
  const b = bogPose(m, s, name === 'flank' || name === 'run3' || name === 'cut' ? 1 : .25); return { ...e, gallop: 0, ...b.life, rear: b.rear, yaw: (e.yaw ?? 0) + b.yaw, headYaw: glance(m.idx, s, name === 'flank' ? .9 : .4), expr: b.rear > .2 ? 'fear' : 'angry' }; };
const dmMan = (m, o) => ({ x: m.x, y: m.y, z: m.z, yaw: m.yaw, phase: 0, stride: 0, tall: 1, key: m.id, template: m.i % 2, ...o });
const LISTS = {
  wallA: (s, t, name) => U.wallA.flatMap(u => battle.list(u, s)).filter(st => !KIT_IDS.has(st.id)).map(st => { const e = entry(st, s, 'wallA'); TW.wallA(e, st, s); return e; }),
  archA: (s, t, name) => U.archA.flatMap(u => battle.list(u, s)).map(st => { const e = entry(st, s, 'archA'); TW.archA(e, st, s); return e; }),
  resA: (s, t, name) => [...U.resA.flatMap(u => battle.list(u, s)).filter(st => !KIT_IDS.has(st.id)).map(st => { const e = entry(st, s, 'resA'); TW.resA(e, st, s, t, name); return e; }),
    // the drummers of the row (not men of the record: they stay at their drums): crouched by them until "NOW, Luvale", then on their feet; from Corin's second blow their arms are the strikes' (cineDrum drumPoseAt: far only)
    ...LU_DM.filter(m => !ROW_FULL.includes(m.di)).map(m => { const rise = sm(E.RISE + .2 + .4 * hsh(m.i, 6), E.RISE + .8 + .4 * hsh(m.i, 6), t), beat = t > ANSWER[0].from - .4;
      return dmMan(m, { expr: beat ? 'fierce' : 'grim', crouch: (.82 + breath(m.i, t, 1.5)) * (1 - rise), lean: .22 * (1 - rise), ...(beat ? DR.drumPoseAt(t, LU_STRIKES[m.di]) : {}) }); })],
  footA: (s, t, name) => U.foot.flatMap(u => battle.list(u, s)).filter(st => !B.isBearer(st.id) && !KIT_IDS.has(st.id)).map(st => { const e = entry(st, s, 'footA'); TW.foot(e, st, s); return e; }),
  footB: (s, t, name) => U.foot.flatMap(u => battle.list(u, s)).filter(st => B.isBearer(st.id) && !KIT_IDS.has(st.id)).map(st => { const e = entry(st, s, 'footB'); TW.foot(e, st, s); bannerArm(e, st, s, CARRY.foot); return e; }),
  cavA: (s, t, name) => [...RIDERS.filter(m => !B.isBearer(m.id) && ridden(m, s) && !KIT_IDS.has(m.id)).map(m => ({ ...rider(m, s, name), template: m.idx % ARMIES.cavA.k, ...swordArm(m.idx) })), ...(name === 'rout' || name === 'chase' ? B.LEADERS.map(id => battle.men.find(m => m.unit === id)).map(m => rider(m, s, name)) : [])],   // (in the rout's wide the two who led Qi are far ahead in the haze: copies there)
  cavB: (s, t, name) => RIDERS.filter(m => B.isBearer(m.id) && ridden(m, s) && !KIT_IDS.has(m.id)).map(m => { const st = battle.state(m.idx, s), e = rider(m, s, name, st); bannerArm(e, st, s, CARRY.horse); return e; }),
  luCavA: (s, t, name) => LCAV.filter(m => ridden(m, s) && !KIT_IDS.has(m.id)).map(m => { const e = rider(m, s, name), mv = battle.state(m.idx, s).speed > .6, lk = lurk(m.idx, s); return { ...e, template: m.idx % ARMIES.luCavA.k, expr: mv ? 'fierce' : 'grim', ...swordArm(m.idx), ...(lk ? { lean: lk.lean, headPitch: lk.headPitch } : {}) }; }),   // (B-28: low along the neck until each pushes off)
  drumA: (s, t) => QI_DM.slice(2).map(m => dmMan(m, { template: 0, expr: 'stern', lean: .1, ...DR.drumPoseAt(t, QI_STRIKES[m.i]) })),
  // (the riders out of the saddle, each from the frame his horse is no longer ridden: shot, cut down by the reserves (89.6-96), or got down to wade at the boards; on foot, falling, or where they fell)
  fallenA: (s, t, name) => RIDERS.filter(m => !ridden(m, s) && !KIT_IDS.has(m.id)).map(m => { const st = battle.state(m.idx, s), e = { ...AB.copyPose({ ...st, kind: 'foot', cut: null, x: WX(st.x), z: WZ(st.z) }, { i: st.idx, t: s }), y: groundAt(st.x, st.z), key: st.id, template: 0 }; e.expr = st.dead > 0 ? 'dead' : st.expr ?? 'fear'; return e; }),
  // (and their horses, where the record has them: standing where they pulled up, or running on)
  looseA: (s, t, name) => RIDERS.filter(m => !KIT_IDS.has(m.id)).map(m => [m, battle.horseOf(m.idx, s)]).filter(([, h]) => !h.ridden).map(([m, h]) => ({ x: WX(h.x), z: WZ(h.z), yaw: h.yaw, y: groundAt(h.x, h.z) - (h.speed < 3 ? sinkAt(h.x, h.z) : 0), key: 'h' + m.id, gallop: clamp((h.speed - 6) / 6), ...(h.speed > .6 ? { phase: h.phase, stride: clamp(h.speed / 10) } : horseLife(300 + m.idx, t)) })),
};
// ---- the record's arrows (arrowAt: on the arc, then IN what they hit, standing in the mud or riding the man they struck as he falls); one instanced mesh of shafts, one of streaks (clip 14's): the volleys at 85.0, 88.2, 91.0 and every arrow before
const ARROWS = (() => {
  const MAXA = 1100, parts = [[.014, .014, .78, 0, 0, 0, 0x8b6a40], [.03, .03, .09, 0, 0, -.43, 0x6a7078], [.05, .004, .14, 0, 0, .33, 0xe8e0d0], [.004, .05, .14, 0, 0, .33, 0xe8e0d0]], pos = [], col = [];
  for (const [w, h, d, x, y, z, c] of parts) { const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); const cc = new T.Color(c); pos.push(...g.attributes.position.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(cc.r, cc.g, cc.b); }
  const merged = new T.BufferGeometry(); merged.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); merged.setAttribute('color', new T.Float32BufferAttribute(col, 3)); merged.computeVertexNormals();
  const shafts = new T.InstancedMesh(merged, new T.MeshStandardMaterial({ vertexColors: true, roughness: .75 }), MAXA); shafts.frustumCulled = false; shafts.castShadow = false; shafts.name = 'arrows'; scene.add(shafts);
  const sg = new T.BoxGeometry(.012, .012, 1); sg.translate(0, 0, .5);
  const streaks = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: 0xf4f0e6, transparent: true, opacity: .45, depthWrite: false }), MAXA); streaks.frustumCulled = false; streaks.name = 'arrowStreaks'; scene.add(streaks);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(1, 1, 1), Zn = new T.Vector3(0, 0, -1), Zp = new T.Vector3(0, 0, 1), d = new T.Vector3(), bk = new T.Vector3();
  function show(list) { let n = 0, k = 0;
    for (const a of list) { if (n >= MAXA) break; d.set(...a.d).normalize(); q.setFromUnitVectors(Zn, d); p.set(...a.tip).addScaledVector(d, -.475); const w = a.w ?? 1; m4.compose(p, q, sc.set(w, w, 1)); shafts.setMatrixAt(n++, m4);
      if (a.streak > .05 && k < MAXA) { p.set(...a.tip).addScaledVector(d, -.5); q.setFromUnitVectors(Zp, bk.copy(d).negate()); m4.compose(p, q, sc.set(1.4 * w, 1.4 * w, a.streak)); streaks.setMatrixAt(k++, m4); } }
    shafts.count = n; streaks.count = k; shafts.visible = n > 0; streaks.visible = k > 0; shafts.instanceMatrix.needsUpdate = true; streaks.instanceMatrix.needsUpdate = true; }
  return { show, shafts, streaks }; })();
// (round 01: clip 14's rule (I14-23): an arrow's width eases from 1 at 8 m to w at 20 m, its streak only from 6 m, and one in flight within 2.5 m of the glass is not drawn (round 03's crossed gasp's frame as a bar))
const CAMPOS = new T.Vector3(1e9, 0, 0);
function arrowsAt(bt, hide, w = 1.3) { const out = [], c = CAMPOS;
  for (const a of battle.arrows) { if (a.t0 > bt) continue; if (a.into === 'body' && a.who && hide?.has(a.who)) continue; const r = AB.arrowAt(a, bt, { battle, ground: 0 }); if (!r) continue;
    const gy = r.stuck && a.into !== 'body' ? groundAt(r.p[0], r.p[2]) : F, tip = [r.p[0] + OX, r.p[1] + gy, r.p[2] + OZ], dd = hypot(tip[0] - c.x, tip[1] - c.y, tip[2] - c.z);
    if (r.flying && dd < 2.5) continue;
    const ww = 1 + (w - 1) * clamp((dd - 8) / 12); out.push({ tip, d: r.d, streak: r.flying ? 1.5 * clamp((dd - 6) / 6) : 0, w: r.flying ? ww * 1.2 : min(ww, 1.6) }); }
  return out; }
// what each shot draws (B-27, the user: "way too many cavalry and soldier randomly appearing and disappearing ... a systematic solution"; VANISH.md's five mechanisms are gone from this clip): every host, every
//  full figure and every set piece is drawn in every shot, where the battle has it at that shot's time. Draws are cut only from what is out of the frame, by cineCrowd.lensCull at each render (film/README.md,
//  "Nobody vanishes or pops in"); no per-shot table, no thinning, no cull round the lens or the horses
const SHADOWS = new Set(['gates', 'gasp', 'trudge', 'res', 'unc', 'cho', 'leap', 'thru', 'cut', 'run3', 'rise', 'meet', 'struck', 'draw', 'felled']);     // (the copies cast shadows wherever the lens is among them)
const SHOT_NAMES = SHOTS.map(sh => sh.name), lenOf = n => { const i = SHOT_NAMES.indexOf(n); return (i + 1 < SHOT_NAMES.length ? SH[SHOT_NAMES[i + 1]] : END) - SH[n]; };   // (from the shot starts: sequence() keeps no .frames)
let camBusy = false; const camAt = (t, name) => { if (camBusy) return null; camBusy = true; try { return CAMS[name](t, clamp((t - SH[name]) / lenOf(name)))?.pos ?? null; } catch { return null; } finally { camBusy = false; } };
lensCull(scene, Object.values(ARMIES).flatMap(a => a.meshes), { radius: 2 });
const LU_ON = B.PT.toHorse ?? 84.2, leaderIdx = u => battle.men.find(m => m.unit === u).idx;
const pathLu = R.ridePath(trackKeys(leaderIdx('lucian'), LU_ON, 97.5), { horse: hLu, groundAt: gWf, yaw0: EAST, phase: .5 }), pathCo = R.ridePath(trackKeys(leaderIdx('corin'), LU_ON, 97.5), { horse: hCo, groundAt: gWf, yaw0: EAST, phase: .8 });
for (const f of trio) armed(f, true);
let EVERY = [];
function bodies(t, name = shotAt(t).name) {
  tNow = t; const s = btOf(t, name); SPREAD = SPREADS[name] ?? null;
  if (!camBusy) { const p = camAt(t, name); if (p) CAMPOS.copy(p); }
  for (const o of EVERY) o.visible = true;
  sets.qiDrums.forEach(d => { d.visible = true; }); sets.luDrums.forEach((d, i) => { d.visible = true; sets.covers[i].visible = true; });
  // Haldor and Bors: at their marks until the battle's 88, then the rear and the wheel (pathHa, pathBo)
  if (s < 88) { mHa.ride(standing(HM, WEST, t, LIFE.ha), seatHa(t)); mBo.ride(standing(BM, WEST, t, LIFE.bo), seatBo(t)); }
  else { mHa.ride(pathHa.at(s), { hands: 'left', extra: { headYaw: .25 * sm(RS + 1.2, RS + 1.8, s), spine: .014 * sin(t * 2.3) }, path: pathHa }); mBo.ride(pathBo.at(s), { hands: 'reins', extra: { headYaw: .6 * (1 - sm(RS + 1.3, RS + 2, s)), headPitch: -.04 }, path: pathBo }); }
  // Lucian and Corin: on foot at the command drum until the battle's 84.2 (PT.toHorse), then in the saddle where the record has them
  if (s < LU_ON) { hLu.pose(standing(B.MARKS.lucian, EAST, t, LIFE.lu)); stand(lucian, LU_AT, luPose(t), t); hCo.pose(standing(B.MARKS.corin, EAST, t, LIFE.co)); warden.play(t, actD); corin.updateMatrixWorld(true); pullCo.pose(t); malletAt(t, true); }
  else { mLu.ride(pathLu.at(s), { hands: 'left', path: pathLu }); mCo.ride(pathCo.at(s), { hands: 'left', path: pathCo }); pullCo.pose(t); malletAt(t, false); }
  // the drums: Qi's six and Luvale's eleven, every stroke on its own clock
  for (const d of QDR) d.play(t, actD); for (let i = 2; i < 6; i++) DR.drumAnswer(sets.qiDrums[i], QI_STRIKES[i], t);
  for (const L of LDR) { armed(L.fig, false); for (const k of Object.keys(L.d.sticks)) L.d.sticks[k].visible = true; L.d.play(t, L.act); L.fig.updateMatrixWorld(true); L.pull.pose(t); }
  for (const Q of ROW_FAR) { Q.pose(t); DR.drumAnswer(sets.luDrums[Q.di], LU_STRIKES[Q.di], t); }
  // the full figures of the battle, each by the battle's clock
  gaspAt(s); cutterAt(s); bearerAt(s); riseAt(s); MEET?.at(s); REN2?.at(s);
  dustM.update(s); clodM.update(s);
  ARROWS.show(arrowsAt(s, KIT_IDS, name === 'rout' || name === 'gates' || name === 'chase' ? 2 : 1.3));
  for (const [k, a] of Object.entries(ARMIES)) { const list = LISTS[k](s, t, name); if (!list.length) { for (const m of a.meshes) m.visible = false; continue; } a.army.draw(/^loose/.test(k) ? standHorse(list, t) : copyLife(list, t)); cullTo(a, list); for (const m of a.meshes) { m.userData.cast0 ??= m.castShadow; m.castShadow = m.userData.cast0 && SHADOWS.has(name); } }
}

// ================================================================== faces (facial-acting)
const actors = Object.fromEntries(Object.entries({ haldor, bors, lucian, corin, g0: trio[0], g1: trio[1], g2: trio[2], l0: lu[0], d0: ld[0], d1: ld[1], d2: ld[2], bearer, q0: qd[0], q1: qd[1],
  rh: riseF, y7: MEET?.F7.yul, s3: MEET?.F7.south3, s5: MEET?.F7.south5, t1: MEET?.F7.troop1, r2: REN2?.f }).filter(([, f]) => f));
const toWallN = () => P(-12, 5, -10), toWall = () => P(-12, 5, -4), toQi = () => P(0, 5, 2), toDrums = () => P(122, 5, -18), ridgeN = () => P(6, 17, -44), ridgeS = () => P(6, 17, 44), toMud = () => P(34, 4, -12), toLu = () => P(-12, 5, 0), east = () => P(160, 6, 0), toMound = () => P(-22, 6, -12);
const aside = () => P(-15, 5.2, 14), skinQ = k => () => DR.drumHead(sets.qiDrums[k]).C.clone();
// FACIAL_ACTING S2's look (facialActingFilm.js:102, 133-135): the wry cock of the brow, aside, then front, and on the flash of his eyes the resolve
const WRY = { lidU: .12, lidL: 0, browY: .35, browAsym: .6, browTilt: -4, smile: .3, smirk: .7, mouthW: 2.1, headRoll: .06, headPitch: .05 };
const clipOf = (name, bt) => SH[name] + (bt - BT0[name]);
const OPEN = { haldor: 'fury', bors: 'doubt', lucian: 'resolve', corin: 'resolve', g0: 'fear', g1: 'doubt', g2: 'fear', l0: 'resolve', d0: 'resolve', d1: 'resolve', d2: 'resolve', bearer: 'fear', q0: 'fury', q1: 'fury', rh: 'resolve', y7: 'fury', s3: 'fear', s5: 'alarm', t1: 'resolve', r2: 'resolve' };
const BEATS = [
  { who: 'g0', t: SH.gasp + .05, emotion: 'fear', amount: .55, look: toWall }, { who: 'g1', t: SH.gasp + .05, emotion: 'doubt', amount: .6, look: ridgeN }, { who: 'g2', t: SH.gasp + .05, emotion: 'fear', amount: .45, look: toWall },
  { who: 'g0', t: SH.gasp + .8, emotion: 'fear', amount: .7, look: ridgeS, snap: true }, { who: 'g1', t: SH.gasp + 1.5, emotion: 'alarm', amount: .5, look: ridgeS, snap: true }, { who: 'g2', t: SH.gasp + 1.9, emotion: 'fear', amount: .7, look: ridgeN, snap: true }, { who: 'g0', t: SH.gasp + 2.5, emotion: 'fear', amount: .7, look: ridgeN, snap: true },
  // (B-28: Qi's drummers by DRUMMING S9-S11: fresh on the first drum, fading on the second, spent on the third)
  ...['q0', 'q1'].flatMap((who, k) => [{ who, t: SH.d3, emotion: 'pain', amount: .9, look: skinQ(k) }, { who, t: SH.f1 - .05, emotion: 'fury', amount: 1, look: skinQ(k) }, { who, t: SH.f2 - .05, emotion: 'doubt', amount: .8, look: skinQ(k) }, { who, t: SH.f2 + .5, emotion: 'pain', amount: .6, look: skinQ(k) }, { who, t: SH.f3 - .05, emotion: 'pain', amount: 1, look: skinQ(k) }]),
  { who: 'haldor', t: SH.ha1, emotion: 'fury', amount: .9, look: toWall }, { who: 'haldor', t: E.HA + 2.75, emotion: 'shout', amount: 1, look: toDrums }, { who: 'haldor', t: E.KILL - .2, emotion: 'fury', amount: 1, look: toWall },
  { who: 'bors', t: SH.ha1, emotion: 'alarm', amount: .5, look: 'haldor' }, { who: 'bors', t: E.KILL + .4, emotion: 'doubt', amount: .8, look: ridgeN },
  { who: 'corin', t: SH.sees, emotion: WRY, look: aside, snap: true }, { who: 'corin', t: E.FLASH - .12, emotion: WRY, look: toQi, blink: false }, { who: 'corin', t: E.FLASH, emotion: 'resolve', amount: 1, look: toQi, blink: false },
  { who: 'corin', t: E.PULL - .1, emotion: 'resolve', amount: .8, look: () => headG.C.clone() },
  // (B-28: his face at the start of each of his three lines: the first drum fires them, the second fades, the third spends them)
  { who: 'corin', t: E.SPIRIT - .15, emotion: 'shout', amount: 1, look: toQi }, { who: 'corin', t: E.FADES - .15, emotion: 'resolve', amount: .9, look: 'lucian' }, { who: 'corin', t: E.THIRD_C - .15, emotion: 'fury', amount: 1, look: toQi },
  { who: 'corin', t: E.NOW - .1, emotion: 'shout', amount: 1, look: toWallN }, { who: 'corin', t: E.CHARGE - .1, emotion: 'fury', amount: 1, look: toQi },
  { who: 'lucian', t: SH.sees, emotion: 'doubt', amount: .4, look: toQi }, { who: 'lucian', t: E.PULL + .4, emotion: 'alarm', amount: .4, look: 'corin' }, { who: 'lucian', t: E.FADES, emotion: 'resolve', amount: .7, look: 'corin' }, { who: 'lucian', t: E.NOW, emotion: 'fury', amount: .6, look: toQi },
  { who: 'l0', t: SH.leap - .3, emotion: 'shout', amount: 1, look: east },
  ...['d0', 'd1', 'd2'].flatMap((who, k) => [{ who, t: SH.unc - .3, emotion: 'resolve', amount: .8, look: east }, ...DR.drumFace(who, LU_STRIKES[ROW_FULL[k]], { accent: 1.3, base: 'fury', look: east })]),
  { who: 'l0', t: SH.cut, emotion: 'fury', amount: 1, look: 'bearer' }, { who: 'bearer', t: SH.cut, emotion: 'fear', amount: .7, look: 'l0' }, { who: 'bearer', t: T1 - .3, emotion: 'alarm', amount: 1, look: 'l0', snap: true }, { who: 'bearer', t: T1, emotion: 'pain', amount: 1, look: 'l0', snap: true },
  { who: 'haldor', t: SH.rear, emotion: 'alarm', amount: .9, look: toLu }, { who: 'haldor', t: E.WHEEL, emotion: 'fear', amount: 1, look: east }, { who: 'bors', t: SH.rear, emotion: 'alarm', amount: .9, look: toLu }, { who: 'bors', t: E.WHEEL + .2, emotion: 'fear', amount: .8, look: 'haldor' },
  { who: 'rh', t: SH.rise, emotion: 'resolve', amount: .8, look: east }, { who: 'rh', t: SH.rise + .55, emotion: 'shout', amount: 1, look: east },
  ...(MEET ? [{ who: 'y7', t: SH.meet, emotion: 'fury', amount: 1, look: 's3' }, { who: 's3', t: SH.meet, emotion: 'fear', amount: .8, look: 'y7' }, { who: 's3', t: clipOf('meet', MEET.blow7a.tc), emotion: 'pain', amount: 1, look: 'y7', snap: true },
    { who: 's5', t: SH.struck, emotion: 'alarm', amount: .9, look: east }, { who: 's5', t: clipOf('struck', MEET.TH7), emotion: 'pain', amount: 1, look: east, snap: true }, { who: 't1', t: clipOf('clash', MEET.blow7c.tc), emotion: 'pain', amount: 1, look: east, snap: true }] : []),
  ...(REN2 ? [{ who: 'r2', t: SH.draw, emotion: 'resolve', amount: 1, look: 'g2' }, { who: 'g2', t: SH.felled, emotion: 'fear', amount: .8, look: 'r2' }, { who: 'g2', t: clipOf('felled', REN2.TH), emotion: 'pain', amount: 1, look: 'r2', snap: true }] : []),
].filter(b => actors[b.who]);
const face = faceScript({ cast: actors, duration: END, cuts: SHOTS.slice(1).map(s => s.at), opening: Object.fromEntries(Object.entries(OPEN).filter(([k]) => actors[k])), beats: BEATS,
  lines: [{ ...LINES[0], to: toWall, emotion: 'fury', amount: 1, after: 'fury' }, { ...LINES[1], to: toQi, emotion: 'resolve', amount: 1, after: 'fury' }] });
const FACES = { d3: ['q0', 'q1'], f1: ['q0', 'q1'], f2: ['q0', 'q1'], f3: ['q0', 'q1'], gasp: ['g0', 'g1', 'g2'], ha1: ['haldor', 'bors'], ha2: ['haldor', 'bors'], rear: ['haldor', 'bors'], sees: ['corin', 'lucian'], rip: ['corin', 'lucian'], c1: ['corin', 'lucian'], lu: ['corin', 'lucian'], c3: ['corin', 'lucian'], chg: ['corin', 'lucian'], thun: ['corin', 'lucian'],
  res: ['corin', 'lucian'], unc: ['d0', 'd1', 'd2'], cho: ['d0', 'd1', 'd2'], drm: ['d0', 'd1', 'd2'], cut: ['l0', 'bearer'], rise: ['rh'], meet: ['y7', 's3'], struck: ['s5'], draw: ['r2'], felled: ['g2'] };
function applyFaces(t, names) { for (const n of names) actors[n].updateMatrixWorld(true); face.apply(t, names, { headShare: .22 }); for (const n of names) { const h = actors[n].head; if (h) h.rotation.z = Math.max(-.17, Math.min(.17, h.rotation.z)); } }   // (round 02, X-10/M-08: a head's roll held within 10 degrees)
const directors = { keep: t => { const n = shotAt(t).name; bodies(t, n); applyFaces(t, (FACES[n] ?? []).filter(k => actors[k] && !(n === 'cut' && !cutM))); } };

// ================================================================== the lenses (camera-shots: a move on every hold; crowd-shots: the few sharp, the turning wide, over the mass; the lens' own focus)
const few = (cam, heads, o) => (t, k) => Camera.fewSharp(cam(t, k), heads().filter(Boolean), { ...o, share: .8, behind: Math.min(o?.behind ?? 6, 3) });
const fixed = (pos, look, fov, rate = .02, from = 0, arc = 0) => pushIn(() => ({ pos: P(...pos), look: P(...look), fov }), { from, rate, arc });
// a lens by the camera skill (camera-shots): frameFor on the figures as they stand in their shot at t0, with the kind of shot's own size, height and lens (shotKind), from the level direction `dir` (east, south) off them,
// and the move every hold has (pushIn, 8% a second). alsoAt: times of the shot whose heads and feet must be inside too (a man who walks in it).
const framed = (figs, name, kind, o = {}, { dir = null, rate = .08, arc = 0, t0 = SH[name] + .05, alsoAt = [], extra = null } = {}) => { let c = null; return (t, k) => { if (!c) {
  const also = [...(o.also ?? [])]; for (const q of alsoAt) { bodies(q, name); for (const g of figs) also.push(headOf(g).clone(), g.getWorldPosition(V(0, 0, 0))); if (extra) { scene.updateMatrixWorld(true); also.push(...extra()); } }
  bodies(t0, name); scene.updateMatrixWorld(true);
  const f0 = frameFor(figs.length > 1 ? figs : figs[0], { ...shotKind(kind), ...o, ...(also.length ? { also } : {}), ...(dir ? { facing: yawTo(dir[0], dir[1]), side: 0 } : {}) });
  console.info(`clip15 lens ${name}: ${kind}, size ${f0.fit.size.toFixed(2)} from ${f0.fit.dist.toFixed(1)} m${f0.fit.short ? ' (short of its size)' : ''}`);
  c = pushIn(() => ({ pos: f0.pos.clone(), look: f0.look.clone(), fov: f0.fov, roll: f0.roll ?? 0 }), { from: SH[name], rate, arc }); bodies(t, shotAt(t).name); }
  return c(t, k); }; };
const swordBox = () => { const b = new T.Box3().setFromObject(haldor.props.sword); return [b.min.clone(), b.max.clone()]; };   // (Haldor's golden sword, wherever the wave has it)
const GATE_Z = 0;   // (change 3: the one gate, in the middle of the wall's two sections: the cavalry's lane)
const gc = GSPOT.c;
const trudgeZ = pick('trudge', [-12.5, 12.5, -5, 5, -14.5, 14.5, -3, 3, -7, 7].map(z => ({ z, pt: [-9.4, z] })), BT0.trudge, BT0.trudge + 2.6, { above: true }).z;
// (round 03 of the Opus Longspoon builder, X-4: trudge = CROWD_SHOTS S3 `standThree` by its numbers, crowdShotsFilm.js:322-323 (frameFor size .54 from the knee, 3 degrees off the front, fov 40, a truck across .12 m/s
//  under a push-in .03 m/s arc 1.5, rolled 3 degrees; fewLens behind 11): three of Qi's foot who walk west together, coming at the lens, no horse within 2.6 m of them; the lens backing with them 5.5 m before their middle, so they stay from the knee up at S3's size (S3's three stand; these walk): r3a/r3c's lens standing before where they end had them pass it)
const midS = (ms, s) => { const c = [0, 0]; for (const m of ms) { const w = battle.state(m.idx, s); c[0] += w.x / ms.length; c[1] += w.z / ms.length; } return c; };   // (r3d: the copies are drawn at battle.state, not battle.where: the lens on where they are drawn)
// (B-27, the lead: the men the lens saw were packed shoulder to shoulder; packOf: the least distance between two living men (0.9 m more with a horse) in the lens's 30 degrees, 1-16 m from it)
const packOf = (trio, w, a, b) => { let least = 9; for (const s of [a, (a + b) / 2, b]) { const c = mid(trio, s), L = [c[0] + w[0] * 5.5, c[1] + w[1] * 5.5], ps = [];
    for (const m of MEN) { const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null; if (!h && !alive(m, s)) continue; const q = h ?? whereOf(m, s), dx = q.x - L[0], dz = q.z - L[1], dd = hypot(dx, dz); if (dd < 1 || dd > 16 || -(dx * w[0] + dz * w[1]) / dd < .86) continue; ps.push([q.x, q.z, !!h]); }
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) least = min(least, hypot(ps[i][0] - ps[j][0], ps[i][1] - ps[j][1]) - (ps[i][2] || ps[j][2] ? .9 : 0)); }
  return least; };
const TRUDGE = (() => { const a = BT0.trudge, b = a + 2.6, mv = m => { const p = whereOf(m, a), q = whereOf(m, b); return q.x - p.x < -1.2 && hypot(q.x - p.x, q.z - p.z) < 5; };
  const pool = QF.filter(m => alive(m, b + 1) && mv(m)).sort((p, q) => whereOf(p, a).x - whereOf(q, a).x);
  const horseNear = ms => [a, (a + b) / 2, b].some(t => RIDERS.some(r => { const h = battle.horseOf(r.idx, t); return ms.some(m => { const w = whereOf(m, t); return hypot(h.x - w.x, h.z - w.z) < 2.6; }); }));
  let best = null;
  for (const seed of pool.slice(0, 260)) { const two = spacedTwo(seed, pool, a, b); if (!two) continue; const trio = [seed, ...two], c0 = mid(trio, a), c1 = mid(trio, b), wl = hypot(c1[0] - c0[0], c1[1] - c0[1]) || 1, w = [(c1[0] - c0[0]) / wl, (c1[1] - c0[1]) / wl], r = [-w[1], w[0]];
    const ps = trio.map(m => whereOf(m, b)), al = ps.map(q => (q.x - c1[0]) * w[0] + (q.z - c1[1]) * w[1]), ac = ps.map(q => (q.x - c1[0]) * r[0] + (q.z - c1[1]) * r[1]); const ab = max(...al) - min(...al) <= 1.6 && max(...ac) - min(...ac) >= 1.5;   // (r3b: abreast, as S3's three stand: r3b's three came one behind another)
    const pt = [c1[0] + w[0] * 5.0 + r[0] * .26, c1[1] + w[1] * 5.0 + r[1] * .26], hn = horseNear(trio), v = clearOf(pt, a, b, { skip: trio.map(m => m.id) }) - (hn ? 2 : 0) - (ab ? 0 : 1.5), pk = packOf(trio, w, a, b), vv = v - (pk < .9 ? 2 + (.9 - pk) * 4 : 0);
    if (!best || vv > best.v) best = { trio, w, pt, c1, v: vv, hn, ab, pk }; if (vv > .9) break; }
  console.info(`clip15 r03 trudge: ${best?.trio.map(m => m.id)} least gap ${best?.pk?.toFixed(2)} clear ${best?.v.toFixed(2)} horse near ${best?.hn} abreast ${best?.ab} of ${pool.length}`); return best; })();
// (B-27, the lead, 23:10: the spent men in trudge stood shoulder to shoulder, their boards through each other. In that shot only, every man within 20 m of its lens keeps his own walk, moved by one
//  step that drifts at most 0.3 m in the 2.6 s, found so that every 0.1 s no two centres are nearer than 0.95 m (1.9 m to a horse) and none is within 2.5 m of the lens; the record, and clips 14 and 16, are not changed)
/* (the trudge spread is made after the lens room, with the shot's own lens) */
const leapZ = { z: -4.8, zc: 0 };   // (the lens stands 4.8 m north of the cavalry's lane, low, looking west along the mounds at the files setting off)
const segD = (p, a, b) => { const ab = [b[0] - a[0], b[1] - a[1]], k = clamp(((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2 || 1)); return hypot(p[0] - a[0] - ab[0] * k, p[1] - a[1] - ab[1] * k); };
const cutSide = (() => { const m = [CUT.v[0] - CUT.line[0] * .6, CUT.v[1] - CUT.line[1] * .6], n = [-CUT.line[1], CUT.line[0]]; return pick('cut', [[1, 4.8], [-1, 4.8], [1, 4], [-1, 4], [1, 5.8], [-1, 5.8]].map(([sg, r]) => ({ pt: [m[0] + n[0] * r * sg, m[1] + n[1] * r * sg], m })), BT0.cut, BT0.cut + 1.9, { skip: [CUT.victim.id, CUT.killer.id], above: true }); })();
// (the one cut is seen from 4-6 m to its side, inside a host: the men who would stand between the lens and the two are not drawn in that shot)
// (round 01) ARMY_RUSH S21's own lens for the blow, cut5 (armyRushBattleMoves.js 396-398, COPIED by its numbers): back along the rider's way 6.6 m from the struck man, out beyond him from the rider's lane by 1.4
// times his own offset from it (at least 1.2), 1.75 m up, looking at him, 44 degrees, closing 0.45 m/s; he faces it as he faces the rider, and the rider passes beside him. Whoever stands within 1.25 m of its line
// to him or 3.1 m of it over the shot is not drawn in it (the test's keep-out)
const cut5 = (() => { const hq = pathCut.at(tcB), hp = pathCut.at(tcB - .35), fx0 = hq.x - hp.x, fz0 = hq.z - hp.z, fn = hypot(fx0, fz0) || 1, f = [fx0 / fn, fz0 / fn], r = [-f[1], f[0]], w = CUT_MARK ?? XM,
  side = (w.x - hq.x) * r[0] + (w.z - hq.z) * r[1], sg = Math.sign(side) || 1, out = max(1.4 * abs(side), 1.2) * sg;
  const mk = (d0, ok, hy) => { const o = max(abs(ok) * abs(side), 1.2) * sg * Math.sign(ok); return t => { const k = max(0, t - SH.cut), d = d0 - .45 * k; return { pos: V(w.x - f[0] * d + r[0] * o, gyC + hy, w.z - f[1] * d + r[1] * o), look: V(w.x - f[0] * .1 - r[0] * .3 * sg, gyC + 2.0, w.z - f[1] * .1 - r[1] * .3 * sg), fov: 44, roll: .02 }; }; };
  const C = CUT_SHIFT ?? { d0: 6.6, ok: 1.4, hy: 1.75 }, at = mk(C.d0, C.ok, C.hy), rm = viewRoom(framesOf(SH.cut, SH.wheel, t => btOf(t, 'cut'), [CUT.killer.id, CUT.victim.id], [w.x, w.z], 36), at);
  console.info(`clip15 B-27 cut lens: ${C.d0} m back, ${C.ok} out, ${C.hy} m up: what it sees close ${rm.w.toFixed(2)} ${rm.who}`);
  return Object.assign(at, { w }); })();
const runCam = (() => { const s0 = BT0.run3, c0 = runMid(s0), c1 = runMid(s0 + 1.4), d = unit(c1[0] - c0[0], c1[1] - c0[1]), n = [-d[1], d[0]];
  const at_ = sd => s => [c0[0] + d[0] * (6.4 + 4.6 * (s - s0)) + n[0] * sd, c0[1] + d[1] * (6.4 + 4.6 * (s - s0)) + n[1] * sd];
  const side = pick('run3', [0, .9, -.9, 1.8, -1.8].map(sd => ({ sd, pt: s => { const p = at_(sd)(s); return [p[0] - OX, p[1] - OZ]; } })), s0, s0 + 1.4, { skip: RUN.trio.map(m => m.id) }).sd, pos = at_(side);
  return t => { const s = btOf(t, 'run3'), p = pos(s), c = runMid(s); return { pos: V(p[0], F + 1.15, p[1]), look: V(c[0], F + 1.35, c[1]), fov: 38 }; }; })();
// (the rout's lens leads the flight's own middle: the men who run, not those still cut down at the boards)
const QIF = QF.filter(m => alive(m, 97)), medianOf = a => { const b = [...a].sort((p, q) => p - q); return b.length ? b[b.length >> 1] : 0; },
  routMass = t => { const s = btOf(t, 'rout'), xs = [], zs = []; for (const m of QIF) { if (battle.state(m.idx, s).speed < 3) continue; const w = whereOf(m, s); xs.push(w.x); zs.push(w.z); } return { x: WX(medianOf(xs)), z: WZ(medianOf(zs) * .5), dir: [-1, 0], n: xs.length }; };   // (the median, not the mean: the flight is strung out, and its mean lay in the empty ground between its head and its tail)
const hitsOf = (strikes, a, b, pos, weight = 2) => strikes.filter(s => s.t >= a && s.t < b).map(s => ({ t: s.t, pos: pos.clone(), weight, shake: .035 * weight, punch: .0125 * weight, felt: true }));
// (round 01) Haldor's rear is ARMY_RUSH S23 / HORSE_RIDING S5's (armyRushBattleMoves.js 428, AB5, COPIED by its numbers): abeam at his chest, 0.2 of his mount's height ahead of where the horse stands and 1.95 of it
//  out (closing 0.06 a second), 0.5 of it up, looking 0.25 of it ahead at 0.74 of it, 40 degrees. Round 03's lens 1 m up under the horse saw the barding and its belly
const REAR_LEFT = true;
const RY = (() => { try { const m = R.mountMeasure(hHa); if (m.head > 0) return m.head; } catch {} return R.mountMeasure(hCut).head; })();
const rearCam = (() => { const S5 = [WX(HM[0]), WZ(HM[1])], f5 = [-sin(WEST), -cos(WEST)], l5 = [f5[1], -f5[0]], hY = RY;
  // (round 02 of the Opus Longspoon builder, 2026-12-13: HORSE_RIDING S5 `rear` by its numbers, horseRidingMoves.js:515, as the reviews ask (X-2, Gemini B-11): 0.9 hY ahead of the horse, 1.55 hY out and closing 0.065 hY a second, 0.18 hY up, looking 0.03 hY
  //  ahead at 0.61 hY rising 0.03 a second, 44 degrees; on his RIGHT, the sword side (the test's lens is on its rider's left: mirrored), so the neck rises beside him and not across him. Round 01's AB5 stood on his left)
  // (round 05 of the Opus Longspoon builder, the lead: "rear with something soft behind Haldor (S23's melee)": of four sides (left, right, and each a little ahead), the one with the most of Qi's drawn men behind him in the frame,
  //  6-40 m off, read in the page at the rear's middle)
  const r5 = (() => { const s = btOf(SH.rear + 1, 'rear'), men = battle.men.map(m => battle.state(m.idx, s)).filter(st => !(st.dead > 0)).map(st => [WX(st.x) - S5[0], WZ(st.z) - S5[1]]);
    const nz = v => { const n = hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; }, cands = [l5, [-l5[0], -l5[1]], nz([l5[0] + f5[0] * .6, l5[1] + f5[1] * .6]), nz([-l5[0] + f5[0] * .6, -l5[1] + f5[1] * .6]), nz([l5[0] - f5[0] * .7, l5[1] - f5[1] * .7]), nz([-l5[0] - f5[0] * .7, -l5[1] - f5[1] * .7]), nz([l5[0] * .5 - f5[0], l5[1] * .5 - f5[1]]), nz([-l5[0] * .5 - f5[0], -l5[1] * .5 - f5[1]])];   /* (c15r5d: no one within 90 m to his sides: the field is ahead of him, west; two lenses from behind his shoulders) */
    const score = dv => men.filter(([x, z]) => { const al = -(x * dv[0] + z * dv[1]), ac = Math.abs(x * dv[1] - z * dv[0]); return al > 6 && al < 90 && ac < al * .45; }).length, sc = cands.map(score), k = sc.indexOf(Math.max(...sc));
    console.info('clip15 r05 rear sides', JSON.stringify(sc), k); return REAR_LEFT ? l5 : cands[k]; })();   // (c15r5e: no man within 90 m of him but ahead, west: from behind his shoulder (28 / 49 men) his face was lost and the field was specks; his left kept, the test's side)   // (round 03: r3a on his right saw an empty field behind him; on his left (the test's own side) Qi's drums stand behind him, soft)
  // (round 03 of the Opus Longspoon builder: ARMY_RUSH S23's own rear lens, AB5, by its numbers, armyRushBattleMoves.js:428: 0.2 hY ahead, 1.95 hY out closing 0.06 a second, 0.5 hY up, looking 0.25 hY ahead at
  //  0.74 hY, 40 degrees; mirrored to his right as round 02. Level enough that the field behind him is in the frame, soft (the lead: "something soft behind Haldor, as S23 has"); S5's lens 0.7 m up saw sky)
  // (round 08, the lead: Bors back, soft, behind him: from 0.2 hY ahead he stood exactly behind Haldor (one doubled man, fx/r8e t52.40); 1.0 hY behind abeam (27 degrees) puts his horse 2.1 m to the right of
  //  Haldor's in the frame, clear of the rearing head and neck, which go up on the left (at 0.3 hY his horse stood under the rearing one, r8f t53.00); Haldor's face comes to the lens as he wheels east)
  const AH = -1.0; return t => { const u = t - SH.rear; return { pos: V(S5[0] + f5[0] * AH * hY + r5[0] * (1.95 - .06 * u) * hY, F + .5 * hY, S5[1] + f5[1] * AH * hY + r5[1] * (1.95 - .06 * u) * hY), look: V(S5[0] + f5[0] * .25 * hY, F + .74 * hY, S5[1] + f5[1] * .25 * hY), fov: 40, roll: 0 }; }; })();

// (round 01) the countercharge's lenses, each COPIED from the army-rush test by its numbers (the brief: never rescaled), on the record's own riders
const LUH = (() => { try { return R.mountMeasure(hCut).head; } catch { return 4; } })();   // (the test's QM.head: the measure of the mount its lens frames)
const luHorse = (id, name) => { const m = battle.men.find(q => q.id === id); return t => { const s = btOf(t, name), h = battle.horseOf(m.idx, s), a = battle.horseOf(m.idx, s - .4), b = battle.horseOf(m.idx, s + .4); return { x: WX(h.x), z: WZ(h.z), yaw: h.yaw, f: unit(b.x - a.x, b.z - a.z) }; }; };
// leap = ARMY_RUSH S9 "the hammer charges" (armyRushBattleMoves.js 157, cavLens with round 14's P14 [3.3, 1.0, 46]): travelling with the open end of the front rank, 3.3 of the rider's heights ahead (less 0.35 a second)
//  and 0.22 out, 0.23 up, looking back across the rank 1.0 of them at 0.48 up, 46 degrees; the rider: the first of the cavalry through the gap (the record's luC3:1)
console.info('clip15 r02 cavalry', JSON.stringify([82.5, 83, 83.5, 84, 84.5, 85, 85.5, 86, 87, 88].map(s => { const v = LCAV.map(m => battle.horseOf(m.idx, s)).filter(h => h.ridden).map(h => h.speed ?? 0).sort((a, b) => b - a); const lane = battle.men.filter(m => /^qi/.test(m.unit) && !/^qiC/.test(m.unit)).map(m => battle.state(m.id, s)).filter(q => !(q.dead > 0) && q.x > -16 && q.x < -4 && Math.abs(q.z) < 4).length; return [s, +(v.reduce((a, b) => a + b, 0) / (v.length || 1)).toFixed(2), +(v[0] ?? 0).toFixed(2), +(v[4] ?? 0).toFixed(2), lane]; })));
const cavAt = (ld, t) => { const s = ld(t), k = t - SH.leap, [fx, fz] = s.f, rx = -fz, rz = fx, hY = LUH, P14 = [3.3, 1.0, 46];
  return { pos: V(s.x + fx * (P14[0] - .35 * k) * hY + rx * .22 * hY, F + .23 * hY, s.z + fz * (P14[0] - .35 * k) * hY + rz * .22 * hY), look: V(s.x - rx * P14[1] * hY, F + .48 * hY, s.z - rz * P14[1] * hY), fov: P14[2], roll: 0 }; };
// (B-27, the lead, 23:45: at the head of the files the S9 lens was overtaken (a belly over it at 46.1, a barding filling the picture); a lens standing ahead saw only Qi's host. ARMY_RUSH S9 still
//  (cavLens, round 14's P14 [3.3, 1.0, 46]): of the six first through the gap, the rider, and the lens's distance ahead (2.6-4.2 of his heights), its step out from the open end and its height
//  (0.23-0.45 of his heights) that leave it nobody close)
const LEAP = (() => { const s9 = BT0.leap + 1, c6 = LCAV.map(m => ({ m, h: battle.horseOf(m.idx, s9) })).filter(c => c.h.ridden && abs(c.h.z) < 3).sort((p, q) => q.h.x - p.h.x).slice(0, 6), hY = LUH; let best = null;
  // (B-40: the lens ran ahead of one horse of the record frame by frame, 3.3 of his heights out along his heading: each step of the sim's steering swung it, 0.5 to 6.7 m/s from
  //  frame to frame. calm: the horse's place and heading averaged over 0.5 s, the lens carried as a camera car is)
  const calm = ld => t => { let x = 0, z = 0, fx = 0, fz = 0; const K = 7; for (let i = -K; i <= K; i++) { const q = ld(t + .25 * i / K); x += q.x; z += q.z; fx += q.f[0]; fz += q.f[1]; } const m = 2 * K + 1, q0 = ld(t); return { ...q0, x: x / m, z: z / m, f: unit(fx, fz) }; };
  const S9 = (ld0, A, Bs, H) => { const ld = calm(ld0); return t => { const q = ld(t), k = t - SH.leap, [fx, fz] = q.f, rx = -fz, rz = fx; return { pos: V(q.x + fx * (A - .35 * k) * hY + rx * Bs * hY, F + H * hY, q.z + fz * (A - .35 * k) * hY + rz * Bs * hY), look: V(q.x - rx * hY, F + .48 * hY, q.z - rz * hY), fov: 46, roll: 0 }; }; };
  search: for (const cd of c6.slice(0, 3)) { const ld = luHorse(cd.m.id, 'leap'), p0 = ld(SH.leap), T = framesOf(SH.leap, SH.leap + lenOf('leap'), t => btOf(t, 'leap'), [cd.m.id], [p0.x, p0.z], 40);
    for (const [A, Bs, H] of [[3.3, .22, .23], [3.3, .6, .23], [4.2, .22, .23], [3.3, .22, .45], [3.3, .22, 1.0], [3.3, .6, 1.3], [4.2, .22, 1.3], [3.3, .22, 1.6], [2.6, .6, 1.6]]) { const cam = S9(ld, A, Bs, H), rm = viewRoom(T, cam, { ks: [.15, .3], rHorse: 4.5 });
      if (!best || rm.w > best.rm.w) best = { id: cd.m.id, cam, A, Bs, H, rm }; if (rm.w >= 0) break search; } }
  console.info(`clip15 B-27 leap lens: ARMY_RUSH S9 on ${best?.id}, ${best?.A} of his heights ahead, ${best?.Bs} out, ${best?.H} up, what it sees close ${best?.rm.w.toFixed(2)} ${best?.rm.who} (of ${min(3, c6.length)} riders)`);
  return best ?? { id: 'luC3:1', cam: S9(luHorse('luC3:1', 'leap'), 3.3, .22, .23) }; })();
const LEAD9 = LEAP.id, lead9 = luHorse(LEAD9, 'leap'), cavLens = LEAP.cam;
// thru = ARMY_RUSH S7 "a champion rides out at the gallop" (armyRushBattleMoves.js 153, cavRide): beside him, 2.4 m off on his rein side, 8.4 m ahead, at 0.64 of his height looking at 0.56 of it, 30 degrees,
//  the host he rides out of soft behind him; the rider: the one whose blade takes the bearer in the next shot (luC4:1), out through the opened wall
const champ = luHorse(CUT.killer.id, 'thru');
// gates = ARMY_RUSH S20 "the hammer wheels round the end of their line, seen from above" (armyRushBattleMoves.js 360-366, CAMS.wheel, COPIED): over the hidden cavalry from behind and above, gaining on it as it moves
//  off, the wall swinging open ahead of it; nobody readable (deepLens)
// (round 02 of the Opus Longspoon builder, the reviews X-1/X-9/M-02: CROWD_SHOTS S4 `rushWide` by its numbers, crowdShotsFilm.js:328-329: from high over the south end of the gate, turning 26 degrees across it all the way
//  (az -14 to 12, 84 to 76 m out, 31 to 27 m up, the look drifting 6 m north, 40 degrees, rolled -2 to 2), its deepLens on the gate's line: the sections swing across the frame, the horse comes in from the left, Qi's foot
//  from the right. Round 01's S20 over the horse's backs had 25-30 riders big and sharp under the lens and the swing unread)
const gatesCam = (() => { const w = Camera.turningWide({ at: SH.gates, len: lenOf('gates'), centre: [WX(B.WALL_X - 2), F, WZ(0)], az: [-103, -77], r: [26, 23], h: [30, 28], drift: [6, 0], fov: 40, roll: [-2, 2] }); return t => Camera.deepLens(w(t), V(WX(B.WALL_X), F + 1, WZ(0))); })();   // (round 03, the lead: both sections' swing read: from behind the wall on Luvale's side, 30 m up and about 50 degrees down, square to it, so both doors open away from the lens with the horse going out between them; S4's turn of 26 degrees, its fov and roll. r3a's lens from the east had Qi's mass before the wall)   // (S4's turn, look, angle and roll; its distance 0.7 and its height 1.15 of the test's: at 84 m out a hill of the set's south filled the lower third)
const gatesCam01 = (() => { const ids = LCAV.map(m => m.idx), at = s => { let x = 0, z = 0, n = 0; for (const i of ids) { const h = battle.horseOf(i, s); if (!h.ridden) continue; x += h.x; z += h.z; n++; } return n ? [WX(x / n), WZ(z / n)] : [WX(-28), WZ(0)]; };
  const mass = t => { const s = btOf(t, 'gates'), p = at(s), a = at(s - .35), b = at(s + .35), dx = b[0] - a[0], dz = b[1] - a[1], d = hypot(dx, dz); return { x: p[0], z: p[1], dir: d > .05 ? [dx / d, dz / d] : [1, 0] }; };
  const o = Camera.overTheMass(mass, { at: SH.gates, len: 2.6, back: [24, 12], up: [18, 15], side: [12, 8], ahead: [16, 19], lookY: [1.2, 1.3], fov: 46, roll: [-6, 2], ground: F });
  return t => { const c = o(t), m = mass(t); return Camera.deepLens(c, V(m.x + m.dir[0] * 12, F + 1, m.z + m.dir[1] * 12), 6); }; })();
// rout = ARMY_RUSH S24 "their blocks break, seen steeply from above" (armyRushBattleMoves.js 215-220, COPIED): over the flight from behind and above, gaining on it, nobody readable
// (B-40, the user, 2026-12-16, on the rout at 1:05: "the camera shakes in an unnatural way here". The lens followed routMass, the median of the men running, frame by frame:
//  it hopped from one man to the next as men crossed its speed or passed each other, 2.6 to 62 m/s from frame to frame on a 13.3 m/s glide (b40/lens-before). The army-rush
//  test's S24 follows a planned track (armyRushBattleMoves.js 215-220, routOf(...).mass), never a per-frame middle. steadyLine: the middle sampled every 0.5 s over the shot
//  (and 0.5 s either side), fitted with a straight line, the flight's steady speed: the lens glides at it. The chase's mean of the riders gets the same (it stopped dead
//  in its last 5 frames, 21 m/s to 0, when the mean lost its riders))
const steadyLine = (at, len, raw) => { let fit = null; return t => { if (!fit) { const S = []; for (let u = at - .5; u <= at + len + .5 + 1e-6; u += .5) { const m = raw(u); if (m && m.n > 0) S.push([u, m.x, m.z]); }
    const n = S.length || 1, mt = S.reduce((a, q) => a + q[0], 0) / n, line = k => { const my = S.reduce((a, q) => a + q[k], 0) / n; let num = 0, den = 0; for (const q of S) { num += (q[0] - mt) * (q[k] - my); den += (q[0] - mt) ** 2; } const b = den ? num / den : 0; return [my - b * mt, b]; };
    fit = { x: line(1), z: line(2) }; console.info(`clip15 B-40 steady line from ${at.toFixed(2)}: ${S.length} samples, ${hypot(fit.x[1], fit.z[1]).toFixed(2)} m/s`); }
  return { x: fit.x[0] + fit.x[1] * t, z: fit.z[0] + fit.z[1] * t }; }; };
const routCam = (() => { const line = steadyLine(SH.rout, lenOf('rout'), routMass), mass = t => { const m = line(t); return { x: m.x, z: m.z, dir: [1, 0] }; };
  const o = Camera.overTheMass(mass, { at: SH.rout, len: lenOf('rout'), back: [27, 9], up: [21, 17], side: [-10, -5], ahead: [8, 12], lookY: [1, 1.2], fov: 46, roll: [5, -3], ground: F });
  return t => { const m = mass(t); return Camera.deepLens(o(t), V(m.x + 10, F + 1, m.z), 7); }; })();
// res = ARMY_RUSH S2's leaderCam (armyRushBattleMoves.js 89, COPIED with its defaults: 3.2 m before him, 1.2 m up, looking at 1.45 m, 0.35 to the side, 34 degrees, pushing in 0.25 m/s): Corin before the host
//  he speaks to, the hidden cavalry behind him (B-17); he faces the wall he orders out
const leaderCam = (mark, yaw, { d = 3.2, h = 1.2, up = 1.45, side = .35, fov = 34, rate = .25, from = 0, roll = 0 } = {}) => t => { const m = typeof mark === 'function' ? mark(t) : mark, fx = -sin(yaw), fz = -cos(yaw), rx = cos(yaw), rz = -sin(yaw), k = max(.9, d - rate * max(0, t - from));
  return { pos: V(m.x + fx * k + rx * side, F + h, m.z + fz * k + rz * side), look: V(m.x, F + up, m.z), fov, roll }; };
let resMark = null; const resCam = t => { if (!resMark) { bodies(SH.res + .05, 'res'); const p = corin.getWorldPosition(V(0, 0, 0)), w = toWall(); const q = corin.getWorldQuaternion(new T.Quaternion()), fw = V(0, 0, -1).applyQuaternion(q); resMark = { x: p.x, z: p.z, yaw: yawTo(fw.x, fw.z), wall: yawTo(w.x - p.x, w.z - p.z) }; bodies(t, 'res'); }
  return leaderCam(resMark, resMark.yaw, { d: 4.3, h: 1.2, up: 2.1, side: .4, fov: 40, rate: .3, from: SH.res })(t); };   // (round 02 of the Opus Longspoon builder, 2026-12-13: on his own facing, by S2's `haldor` numbers, armyRushBattleMoves.js:117 (X-5, Gemini B-07): round 01 aimed at the wall, 90 degrees off his face)
// (round 01) thun = DRUMMING S14 by its numbers (skillTests/drummingMoves.js 112, "the warden beats it": 3.1 m before the drum on the drummer's axis and 1.25 m to its side, 1.78 m up, looking 0.7 m past the
//  drum's middle toward him at 1.5 m, 40 degrees, pushing in 0.035 m/s and arcing -2 degrees), on the side away from Lucian; still shaken by each great blow (impactCam)
const S14_CAM = (() => { const dc = headG.C.clone(), cm = P(B.MARKS.corinDrum[0], 0, B.MARKS.corinDrum[1]), ax = unit(dc.x - cm.x, dc.z - cm.z), lp = P(B.MARKS.lucianDrum[0], 0, B.MARKS.lucianDrum[1]);
  let sd = [-ax[1], ax[0]]; if (sd[0] * (lp.x - dc.x) + sd[1] * (lp.z - dc.z) > 0) sd = [-sd[0], -sd[1]]; const g = groundAt(dc.x - OX, dc.z - OZ);
  return pushIn(() => ({ pos: V(dc.x + ax[0] * 3.1 + sd[0] * 1.25, g + 1.78, dc.z + ax[1] * 3.1 + sd[1] * 1.25), look: V(dc.x - ax[0] * .7, g + 1.5, dc.z - ax[1] * .7), fov: 40 }), { from: SH.thun, rate: .035, arc: -2 }); })();
// (round 03 of the Opus Longspoon builder, X-7: the drums on DRUMMING's numbers (skillTests/drummingMoves.js). The test's row is 1.8-2.4 m a drum; Luvale's is 5 m: the test's offsets along and before the row are
//  scaled by the row's own spacing (s), its heights and angles kept. The drummers face east, the lens before them on the east)
const ROWS = (() => { const zs = ROW_FULL.map(ROW_Z), x = ROW_X(ROW_FULL[1]), zc = (min(...zs) + max(...zs)) / 2; return { x, zc, s: (max(...zs) - min(...zs)) / 8.4, g: groundAt(x, zc) }; })();
const PAIR = (() => { const za = ROW_Z(ROW_FULL[1]), zb = ROW_Z(ROW_FULL[2]), x = ROW_X(ROW_FULL[1]), zm = (za + zb) / 2; return { x, zm, s: abs(zb - za) / 1.8, tw: Math.sign(za - zm), g: groundAt(x, zm) }; })();
const QDH = [0, 1].map(i => DR.drumHead(sets.qiDrums[i]).C.clone()), LDH = [ROW_FULL[1], ROW_FULL[2]].map(i => DR.drumHead(sets.luDrums[i]).C.clone());
let haMark = null; const ha1Cam = t => { if (!haMark) { bodies(SH.ha1 + .05, 'ha1'); const b = haldor.getWorldPosition(V(0, 0, 0)); haMark = { x: b.x, z: b.z, hy: headOf(haldor).y - F }; console.info('clip15 r03 ha1', JSON.stringify({ hy: +haMark.hy.toFixed(2) })); bodies(t, 'ha1'); }
  return leaderCam(haMark, WEST + 30 * PI / 180, { d: 4.3, h: haMark.hy - .65, up: haMark.hy + .25, side: .4, fov: 40, rate: .3, from: SH.ha1 })(t); };
// ---- B-27/B-28: the new shots' lenses, each COPIED from its test by its numbers
const fovFor = (height, dist) => 2 * Math.atan(height / 2 / dist) * 180 / PI;   // (horseRidingMoves.js:60)
// sees = FACIAL_ACTING S2 (facialActingFilm.js:281): low before his face and a little to his left, 3.0 m closing to 2.5, at 1.18 m, on his eyes, 28 degrees, rolled 0.21 (the Dutch tilt)
const seesCam = (() => { let c = null; return (t, k) => { if (!c) { bodies(SH.sees + .05, 'sees'); corin.updateMatrixWorld(true); const h = corin.head.getWorldPosition(V(0, 0, 0)), q = toQi(), d = unit(q.x - h.x, q.z - h.z); c = { h, d, l: [d[1], -d[0]], g: groundAt(h.x - OX, h.z - OZ) }; bodies(t, shotAt(t).name); }
  const { h, d, l, g } = c, e = headOf(corin); return { pos: V(h.x + d[0] * (3.0 - .5 * k) + l[0] * (.28 + .1 * k), g + 1.18, h.z + d[1] * (3.0 - .5 * k) + l[1] * (.28 + .1 * k)), look: V(e.x, e.y - .2, e.z), fov: 28, roll: .21 }; }; })();
// rise = HORSE_RIDING II `start` (horseRidingMoves.js:511): ahead of the rider 1.81 of his mount's height (0.29 more a second), 1.61 of it out to his side, 0.26 of it up, looking along his way at 0.52 of it, 40 degrees
const riseCam = RISE ? (() => { const P2 = riseP.sample(BT0.rise), f = RISE.f, r = [RISE.r[0] * RISE.sd, RISE.r[1] * RISE.sd], gy = gWf(P2.x, P2.z), hY = riseHY;
  return t => { const k = t - SH.rise, cur = riseP.sample(btOf(t, 'rise')), al = (cur.x - P2.x) * f[0] + (cur.z - P2.z) * f[1];
    return { pos: V(P2.x + f[0] * (1.81 + .29 * k) * hY + r[0] * 1.61 * hY, gy + .26 * hY, P2.z + f[1] * (1.81 + .29 * k) * hY + r[1] * 1.61 * hY), look: V(P2.x + f[0] * (.8 * al + .13 * hY), gy + .52 * hY, P2.z + f[1] * (.8 * al + .13 * hY)), fov: 40, roll: 0 }; }; })() : null;
// the meeting: HORSE_RIDING act VII's lenses (horseRidingMoves.js 544-547), and act IV's struck4 (527) on the rider Ren shoots
const MEET_CAMS = MEET ? (() => { const { XC, Z, P7, H7, F7, blow7a, blow7c, TH7 } = MEET, ms = n => R.mountMeasure(H7[n], F7[n]), Y = ms('yul'), Hs = ms('south3'), Hn = ms('south5'), Hr = ms('ren'), XW = WX(XC), Zw = n => WZ(Z[n]);
  const tallest = max(...Object.keys(H7).map(n => ms(n).head)), topMax = max(...Object.values(H7).map(h => h.measure.top)), ZC = (Zw('yul') + Zw('troop1')) / 2, u = (t, n) => t - SH[n];
  const hit = (name, bt, pos, w = 1.4) => ({ t: SH[name] + (bt - BT0[name]), pos: pos.clone(), weight: w, shake: .045, punch: .018 }), s5 = P7.south5.sample(TH7), s5p = V(s5.x, F + Hn.chest, s5.z);
  return {
    // wheel = groups7: from 2 m short of the meeting, between two lanes, along them, 14 degrees: Qi's riders coming on
    wheel: t => { const zl = (Zw('south3') + Zw('troop1')) / 2; return { pos: V(XW - 2, F + (.56 + .08 * u(t, 'wheel')) * Hs.top, zl), look: V(XW + 40, F + .84 * Hs.top, zl), fov: 14, roll: 0 }; },
    // meet = first7: over the Luvale rider's left shoulder, at the Qi rider coming down his sword side
    // (parity round 2: first7's numbers are the test's, where yul rides -x; here he rides +x (Luvale's heading), so x is mirrored (d) and the side kept away from south3's lane: the lens before him, as the test's)
    meet: impactCam(few(t => { const s = P7.yul.sample(btOf(t, 'meet')), zs = Zw('south3'), d = 1, side = Math.sign(zs - s.z) || 1; return { pos: V(s.x + 1.19 * Y.head * d, F + Y.shoulders + .08, s.z - .44 * Y.head * side), look: V(s.x - .77 * Y.head * d, F + Hs.chest - .1, s.z + .6 * (zs - s.z)), fov: 40, roll: 0 }; }, () => [headOf(F7.yul), headOf(F7.south3)], { behind: 6 }), [hit('meet', blow7a.tc, blow7a.point)]),
    // clash = clash7: from beyond the last lane, across them all, the frame's height 1.35 of the tallest mount at the lanes' middle
    clash: (() => { const zl = Zw('ren') + 1.52 * Hr.head, zm = ZC + 1, d = zl - zm; return impactCam(t => ({ pos: V(XW - 1 + .3 * u(t, 'clash'), F + .28 * topMax, zl), look: V(XW - 1, F + .45 * tallest, zm), fov: fovFor(tallest * 1.35, d), roll: 0 }), [hit('clash', blow7c.tc, blow7c.point, 1.2), hit('clash', TH7, s5p, 1)]); })(),
    // struck = struck4: travelling beside the Qi rider on the side he falls, at his chest, 1.48 of his head ahead
    struck: (sd => impactCam(few((c => t => { const tf = SH.struck + TH7 + .4 - BT0.struck; if (t <= tf) return c(t); const u = min(t - tf, .4), o = c(tf + u - u * u / .8), h = headOf(F7.south5);   /* (B-40: the lens came to rest from 17.6 m/s in one frame; it now brakes evenly to rest in 0.4 s, as a camera car does, 1.5 m/s less each frame) */ return { ...o, look: o.look.clone().lerp(h, .8 * sm(tf, tf + .6, t)) }; })(travelCam(t => P7.south5.sample(btOf(t, 'struck')), { side: sd, dist: 1.23 * Hn.head, height: Hn.chest - .65, lookUp: Hn.chest - .25, fov: 40, ahead: 1.48 * Hn.head, aim: 1, ground: F, from: SH.struck, gain: 0 })), () => [headOf(F7.south5)], { behind: 5 }), [hit('struck', TH7, s5p, 1.6)]))((() => {
      // (B-27, the lead: a rider of the meeting went past the lens's edge; the side of the struck man whose lens the record and the meeting's own riders leave clearest)
      const own = Object.values(MEET.PK).map(c => c.m.id), s0 = P7.south5.sample(BT0.struck), T = framesOf(SH.struck, SH.draw, t => btOf(t, 'struck'), own, [s0.x, s0.z], 30), tf = SH.struck + TH7 + .4 - BT0.struck;
      for (const q of T) for (const n of Object.keys(P7)) if (n !== 'south5') { const p = P7[n].sample(btOf(q.t, 'struck')); q.L.push([p.x, p.z, true, n]); }
      let best = null; for (const sd of [1, -1]) { const c = travelCam(t => P7.south5.sample(btOf(t, 'struck')), { side: sd, dist: 1.23 * Hn.head, height: Hn.chest - .65, lookUp: Hn.chest - .25, fov: 40, ahead: 1.48 * Hn.head, aim: 1, ground: F, from: SH.struck, gain: 0 }), rm = viewRoom(T, t => c(min(t, tf)), { rHorse: 2.5 }); if (!best || rm.w > best.w) best = { sd, w: rm.w, who: rm.who }; }
      console.info(`clip15 B-27 struck lens: side ${best.sd}, what it sees close ${best.w.toFixed(2)} ${best.who}`); return best.sd; })()),
  }; })() : null;
// the flank archer: act IV's draw3 (horseRidingMoves.js:523) beside him on his bow side; and the spent man's fall by down4's numbers (528: 5.7 m off the spot, 0.6 m up, closing 0.2 m a second, 42 degrees),
//  from the side of him the record leaves clearest and neither of the other two stands before
const REN_CAMS = REN2 ? (() => { const { PR, Hr, TH } = REN2, g = GM[2], fw = [-sin(g.yaw), -cos(g.yaw)], spot = [g.x - fw[0] * .9, g.z - fw[1] * .9];
  const cands = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * PI / 4, d = [cos(a), sin(a)], pos = [spot[0] + d[0] * 5.7, spot[1] + d[1] * 5.7], side = abs(d[0] * fw[1] - d[1] * fw[0]);
    const occl = GM.slice(0, 2).some(o => { const ax = spot[0] - pos[0], az = spot[1] - pos[1], bx = o.x - pos[0], bz = o.z - pos[1], L = hypot(ax, az), cr = abs(ax * bz - az * bx) / L, al = (ax * bx + az * bz) / L; return al > 0 && al < L && cr < 1.1; });
    return { d, pos, v: min(2, clearOf([pos[0] - OX, pos[1] - OZ], BT0.felled - .2, BT0.felled + 2)) + side - (occl ? 5 : 0) }; }).sort((p, q) => q.v - p.v), L = cands[0];
  console.info(`clip15 B-27 felled lens: from ${JSON.stringify(L.d.map(v => +v.toFixed(2)))}, score ${L.v.toFixed(2)}`);
  return {
    // (B-27, the lead: a neighbour's blade stood between the lens and the bow: the test's draw3 lens on the side and at the distance REN2's choice found clear)
    draw: few(travelCam(t => PR.sample(btOf(t, 'draw')), { side: DRAW_LENS?.side ?? -1, dist: DRAW_LENS?.dist ?? 2.3, height: Hr.eyes - .8, lookUp: Hr.eyes - .4, fov: 36, ahead: DRAW_LENS?.ahead ?? 4.4, aim: 1, ground: F, from: SH.draw, gain: 0 }), () => [headOf(REN2.f)], { behind: 5 }),
    felled: impactCam(few(t => { const k = t - SH.felled, p = [L.pos[0] - L.d[0] * .2 * k, L.pos[1] - L.d[1] * .2 * k]; return { pos: V(p[0], g.y + .6, p[1]), look: V(spot[0], g.y + .8, spot[1]), fov: 42, roll: 0 }; }, () => [headOf(trio[2])], { behind: 4 }),
      [{ t: SH.felled + (TH - BT0.felled), pos: V(g.x, g.y + 1.3, g.z), weight: 1, shake: .03, punch: .012 }]),
  }; })() : null;
const CAMS = {
  // (round 03, X-7: DRUMMING S11 `the third` by its numbers, drummingMoves.js:109 (fov 36, push .025, arc 1.5, from the chest), both spent drummers and both skins in the frame, FEW [0, 1, 'd0', 'd1']; Qi's two drums stand one behind the other on the drummers' axis, so the lens keeps round 02's 33 degrees off it that sets them side by side)
  // (parity round 2, 2026-12-15: d3/f1/f2/f3 framed both drummers, who stand one behind the other along x (each east of his drum, facing west), so the lens stood beside the near one: side-on.
  //  Now the near one is the subject, the far one's head kept in the frame, and the lens in front of them: f1 = DRUMMING S9 (15 degrees off the front, 36), f2 = S10 (11 degrees, wider, 48),
  //  f3 and d3 = S11 (three-quarter front, 40 degrees, from either side))
  d3: few(framed([qd[0]], 'd3', 'free', { size: .72, height: 'chest', fov: 36, also: QDH }, { dir: [-4.6, -3.9], rate: .025, arc: 1.5, alsoAt: [SH.d3 + .05], extra: () => [headOf(qd[1])] }), () => [...qd.map(headOf), ...QDH.map(v => v.clone())], { behind: 9 }),
  gasp: few(framed(trio, 'gasp', 'twoShot', { size: .8, fov: 40 }, { dir: [-7.2, .72], rate: .05, arc: 1.5, t0: SH.gasp + .4 }), () => trio.map(headOf), { behind: 6 }),
  // (B-28: Corin's three lines each over one tiring drum, DRUMMING S9 -> S10 -> S11, drummingMoves.js 107-109: S9 `fresh` 48 degrees, S10 `fading` 36 from further to the side, S11 `spent` 36 pushing in; both drummers
  //  and both skins in each, 33 degrees and more off their file so the two stand side by side)
  f1: few(framed([qd[0]], 'f1', 'free', { size: .72, height: 'chest', fov: 36, also: QDH }, { dir: [-5.8, -1.6], rate: .03, arc: 1, alsoAt: [SH.f1 + .05], extra: () => [headOf(qd[1])] }), () => [...qd.map(headOf), ...QDH.map(v => v.clone())], { behind: 9 }),
  f2: few(framed([qd[0]], 'f2', 'free', { size: .55, height: 'chest', fov: 48, also: QDH }, { dir: [-5.9, 1.2], rate: .03, arc: -1, alsoAt: [SH.f2 + .05], extra: () => [headOf(qd[1])] }), () => [...qd.map(headOf), ...QDH.map(v => v.clone())], { behind: 9 }),
  f3: few(framed([qd[0]], 'f3', 'free', { size: .8, height: 'chest', fov: 36, also: QDH }, { dir: [-4.6, 3.9], rate: .025, arc: 1.5, alsoAt: [SH.f3 + .05], extra: () => [headOf(qd[1])] }), () => [...qd.map(headOf), ...QDH.map(v => v.clone())], { behind: 9 }),
  // (round 03, X-11: ARMY_RUSH S2 `haldor` leaderCam by its numbers, armyRushBattleMoves.js:117 (4.3 m, 1.2 and 2.1 m over a standing man's feet = 0.65 under and 0.25 over his head, side .4, fov 40, push .3), over the saddle; turned 30 degrees to his left so his horse's head is not before him, Bors soft at the edge)
  ha1: few(ha1Cam, () => [headOf(haldor)], { behind: 6 }),
  ha2: few(framed([haldor, bors], 'ha2', 'twoShot', { size: .9 }, { dir: [-6.4, 1.7], rate: .06, arc: -1, alsoAt: [.1, .6, 1.2, 1.8].map(d => SH.ha2 + d), extra: swordBox }), () => [headOf(haldor), headOf(bors)], { behind: 8 }),
  trudge: few(pushIn(truck(t => { const c = midS(TRUDGE.trio, btOf(t, 'trudge')), w = TRUDGE.w, gx = c[0] + w[0] * 5 + w[1] * 1.5, X = -9, x = (gx + X + Math.sqrt((gx - X) ** 2 + .36)) / 2; return { pos: P(x, F + 1.2, c[1] + w[1] * 5 - w[0] * 1.5), look: P(c[0], F + 1.2, c[1]), fov: 40, roll: 2 * PI / 180 }; }, { from: SH.trudge, across: .12 })   /* (the lead, 2026-12-15: 5.5 m straight ahead the lens went on past the north stake rows (x -10.6 at their z; the tips lean 1.2 m east), whose posts then filled the lower half; 5 m to their middle's side it stood in Qi's foot (b34 p2). Now 5 m ahead and 1.5 m toward the middle, held (a soft stop) at x -9, east of every tip (the nearest -9.55 at its z): it backs with them, then they come on from 5.2 m to 2.7 m, whole to from the knee; the stake rows run behind it and beyond the frame's right edge (65 degrees at most, they are at 69 or more: b34 probe15M)) */, { from: SH.trudge, rate: .03, arc: 1.5 }), () => TRUDGE.trio.map(m => { const w = battle.state(m.idx, btOf(tNow, 'trudge')); return P(w.x, F + 1.7, w.z); }), { behind: 11 }),
  sees: few(seesCam, () => [headOf(corin)], { behind: 6 }),   // (B-28: FACIAL_ACTING S2, "eyes flash like flint")
  rip: few(framed([corin], 'rip', 'free', { size: .7, height: 'chest', fov: 38, also: [headG.C.clone(), headG.C.clone().add(V(0, -1.1, 0))] }, { dir: [1.9, 3.6], rate: .03, arc: 1, t0: SH.rip + 1.1, alsoAt: [SH.rip + .05, SH.rip + 2.4] }), () => [headOf(corin), headG.C.clone()], { behind: 6 }),   // (round 03: fewSharp on him and the drum, at most five sharp)
  c1: few(framed([corin], 'c1', 'closeUp', { tilt: 0, size: 1.5 }, { dir: [1.6, 2.6], rate: .06, arc: 1 }), () => [headOf(corin)], { behind: 6 }),
  lu: few(framed([corin, lucian], 'lu', 'twoShot', { size: .9 }, { dir: [3.2, 1.3], rate: .06, arc: 1 }), () => [headOf(corin), headOf(lucian)], { behind: 6 }),   // (round 01: the speaker on screen: Corin speaks, Lucian listens beside him (CAMERA_SHOTS' twoShot, as ha2))
  c3: few(framed([corin], 'c3', 'closeUp', { tilt: 0, size: 1.5 }, { dir: [2.0, 2.3], rate: .05, arc: -1.2 }), () => [headOf(corin)], { behind: 5 }),
  res: few(resCam, () => [headOf(corin)], { behind: 6 }),
  // (round 03, X-6: DRUMMING S7 `down the line` by its numbers, drummingMoves.js:105 (7.3 along the row past its middle, 2.3 before it, 1.5 up, looking .55 behind the drums at 1.15, fov 38, truck across .35 pan .5), the offsets x s; the cloths leave under it on his word, S13's coverPull)
  unc: few(truck(() => ({ pos: P(ROWS.x + 2.3 * 1.19, ROWS.g + 1.5, ROW_Z(ROW_FULL[2]) + 3.7), look: P(ROWS.x - .55 * 1.19, ROWS.g + 1.15, ROWS.zc), fov: 38 }),   /* (round 04: as round 03, the lens 3.7 m past the near drum; 1.19 the old row's scale) */ { from: SH.unc, across: .35, pan: .5 }), () => ld.map(headOf), { behind: 12 }),
  chg: few(framed([corin], 'chg', 'lowHero', { height: 'waist', tilt: 4 }, { dir: [.9, 3.5], rate: .1 }), () => [headOf(corin)], { behind: 8 }),
  // (DRUMMING S14: across the skin to the drummer, looking down on it by about 25 degrees, under his eyes, pushing in; each great blow shakes it)
  thun: impactCam(few(S14_CAM, () => [headOf(corin), headG.C.clone()], { behind: 6, soft: 2.5 }), hitsOf(LORD_STRIKES, SH.thun, SH.cho, headG.C)),
  // (round 03, X-7: DRUMMING S15 `the answer` by its numbers, drummingMoves.js:113: from the front of the row on its middle, 7.3 x s out, 1.45 up, looking 1 x s behind the drums at 1.05, fov 42, push .012 arc 2.5; his blows felt in it)
  cho: impactCam(few(pushIn(() => ({ pos: P(ROWS.x + 4.6, ROWS.g + 1.3, ROWS.zc), look: P(ROWS.x - 1.0, ROWS.g + 1.28, ROWS.zc), fov: 40 }),   /* (round 04: S15 front-on on the three, 2.0 m apart: 5.6 m from the drummers, level, so the three fill the frame) */ { from: SH.cho, rate: .012, arc: 2.5 }), () => ld.map(headOf), { behind: 14 }), hitsOf(LORD_STRIKES, SH.cho, SH.leap, headG.C, 1.2)),
  // (round 03, X-7: DRUMMING S8 `two of them` by its numbers, drummingMoves.js:106: 3.5 x s before the pair, .6 x s toward the first, 1.3 up, looking at the drummers at 1.25, fov 36, push .04; FEW [2, 3, 'd2', 'd3'])
  drm: impactCam(few(pushIn(() => ({ pos: P(PAIR.x + 3.5 * PAIR.s, PAIR.g + 1.3, PAIR.zm + PAIR.tw * .6 * PAIR.s), look: P(PAIR.x - 1.0, PAIR.g + 1.25, PAIR.zm), fov: 36 }), { from: SH.drm, rate: .04 }), () => [headOf(ld[1]), headOf(ld[2]), ...LDH.map(v => v.clone())], { behind: 8, soft: 2.5 }), hitsOf(LU_STRIKES[5].filter(x => x.power >= 1.3), SH.drm, SH.gates, DR.drumHead(sets.luDrums[5]).C, .7)),
  leap: few(cavLens, () => { const s = lead9(tNow); return [V(s.x, F + .9 * LUH, s.z)]; }, { behind: 9 }),
  gates: gatesCam,
  // (round 02 of the Opus Longspoon builder, 2026-12-13: S7's lens by its numbers, as round 01, now on the cutter's own full mount on the cut's gallop (pathCut, in the battle's time), so thru runs on into cut)
  thru: few(travelCam(t => { const s = pathCut.at(btOf(t, 'thru')); return { x: s.x, z: s.z }; }, { side: -1, dist: 2.4, height: .64 * LUH, lookUp: .56 * LUH, fov: 30, ahead: 8.4, gain: -.5, aim: 1, ground: F, from: SH.thru }), () => [headOf(cutter)], { behind: 6 }),
  // (round 02 of the Opus Longspoon builder, 2026-12-13: the S21 lens kept; fewSharp on the rider and the bearer, as the reviews ask (X-3, Gemini B-02): round 01's bare focus left about ten sharp)
  cut: impactCam(few(cut5, () => [headOf(cutter), headOf(bearer)], { behind: 6, soft: .7 }), [{ t: T1, pos: V(cut5.w.x, gyC + 1.3, cut5.w.z), weight: 1.4, shake: .05, punch: .02 }]),
  // (B-27/B-28: the new shots, each its test's lens (above); a lens whose kit failed to solve falls back on the chase's)
  rise: RISE ? few(riseCam, () => [headOf(riseF)], { behind: 6 }) : null,
  wheel: MEET_CAMS?.wheel ?? null, meet: MEET_CAMS?.meet ?? null, clash: MEET_CAMS?.clash ?? null, struck: MEET_CAMS?.struck ?? null,
  draw: REN_CAMS?.draw ?? null, felled: REN_CAMS?.felled ?? null,
  run3: few(runCam, () => RUN.trio.map(m => { const w = battle.state(m.idx, btOf(tNow, 'run3')); return P(w.x, F + 1.7, w.z); }), { behind: 7 }),
  rear: impactCam(few(rearCam, () => [headOf(haldor)], { behind: 1.2, soft: 3 }), [{ t: E.REAR + 32 * F_, pos: P(HM[0] - 1, F, HM[1]), weight: 1.6, shake: .05, punch: .015, felt: true }]),
  rout: routCam,
  // (round 02 of the Opus Longspoon builder, 2026-12-13: CROWD_SHOTS S7 `chaseOver` by its numbers, crowdShotsFilm.js:337-338, over Luvale's riders on the rout from behind, gaining: back 26 to 6, up 12 to 9, side -20 to -4, ahead 34 to 40, looking at 1.2 to 1.4 m, 46
  //  degrees, rolled 6 to -3; its deepLens 40 m ahead at 6 (Opus X-9, Gemini M-03: the pursuers in the rout's view))
  chase: (() => { const ids = LCAV.map(m => m.idx), raw = t => { const s = btOf(t, 'chase'); let x = 0, z = 0, n = 0; for (const i of ids) { const h = battle.horseOf(i, s); if (!h.ridden) continue; x += h.x; z += h.z; n++; } return { x: WX(n ? x / n : 60), z: WZ(n ? z / n : 0), dir: [1, 0], n }; }, line = steadyLine(SH.chase, lenOf('chase'), raw), mass = t => ({ ...line(t), dir: [1, 0] });   // (B-40: steadyLine, as the rout's)
    const o = Camera.overTheMass(mass, { at: SH.chase, len: lenOf('chase'), back: [24, 10], up: [12, 9], side: [-22, 12], ahead: [34, 40], lookY: [1.2, 1.4], fov: 46, roll: [6, -3], ground: F });   // (round 05, the lead: 'chase turning': the lens crosses over the mass, side -22 to +12, the view turning about 35 degrees)
    return t => { const m = mass(t); return Camera.deepLens(o(t), V(m.x + 40, F + 1, m.z), 6); }; })(),
};
const OV = Object.fromEntries((new URLSearchParams(location.search).get('cams') || '').split(';').filter(Boolean).map(q => { const [n, v] = q.split(':'); return [n, v.split(',').map(Number)]; }));   // (a lens by hand for a look: ?cams=name:x,y,z,lx,ly,lz,fov in Longspoon's own metres)
for (const [n, v] of Object.entries(OV)) CAMS[n] = fixed(v.slice(0, 3), v.slice(3, 6), v[6], 0, SH[n]);
const NEAR = { gates: .6, rout: 1.2, trudge: .6, thru: .6, wheel: 1.0, clash: .6 }, FOCUS = { trudge: 12, res: 9, rip: 4.5, thun: 2.6, leap: 5, gates: 11, thru: 9, cut: 4.8, rout: 34, rise: 6, wheel: 30, meet: 4.5, clash: 9, struck: 3.5, draw: 4.5, felled: 5.5 };
for (const n of ['rise', 'wheel', 'meet', 'clash', 'struck', 'draw', 'felled']) CAMS[n] ??= CAMS.chase;
// B-27 (nobody is hidden near a lens any more; VANISH.md): the room the record leaves each lens, every 0.1 s of its shot. A lens the record walks or rides into is moved for its whole shot, by the least
//  sideways step, lift or step in that leaves it 0.3 m clear of every body (0.75 m round a man (his shield and arms), 1.5 m round a horse's middle; a lens over 3.6 m minds nobody), still looking at the same point; a body is never hidden from it
{ const PKIDS = MEET ? new Set(Object.values(MEET.PK).map(c => c.m.id)) : new Set(), OWN = { rise: [RISE?.m.id], thru: [CUT.killer.id], cut: [CUT.killer.id, CUT.victim.id], draw: [REN2?.c.m.id], felled: [REN2?.c.m.id], leap: [LEAD9], trudge: TRUDGE.trio.map(m => m.id), run3: RUN.trio.map(m => m.id) },
    LINE = new Set(['cut', 'thru', 'draw', 'felled', 'rise', 'trudge', 'run3', 'struck', 'meet']);
  const skipOf = (n, id, s) => (OWN[n] ?? []).includes(id) || (PKIDS.has(id) && s > 87.4) || (id === CUT.victim.id && s > BT0.cut - 3);
  const roomOf = (n, cam, off) => { let w = 9, who = ''; for (let t = SH[n] + .02; t < SH[n] + lenOf(n) - .01; t += .1) { let o; try { o = cam(t, 0); } catch { return { w: -9, who: 'throws' }; } const p = o?.pos; if (!p || !o.look) return { w: 9, who: 'no pos' };
      const d0 = o.look.clone().sub(p), r = unit(-d0.z, d0.x), fw = unit(d0.x, d0.z), x = p.x + r[0] * off[0] + fw[0] * (off[2] ?? 0) - OX, z = p.z + r[1] * off[0] + fw[1] * (off[2] ?? 0) - OZ; const y = p.y + off[1] - F; if (y > 3.6) continue; /* (a rider with his sword upright reaches 3.5 m) */ const s = btOf(t, n);
      for (const m of MEN) { if ((KIT_IDS.has(m.id) && skipOf(n, m.id, s)) || B.FIXED.includes(m.unit)) continue; const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null; const q = h ?? whereOf(m, s), d = hypot(q.x - x, q.z - z) - (h ? 1.5 : .75); if (d < w) { w = d; who = `${m.id}@${t.toFixed(2)}`; } }
      for (const m of LEADM) { if (s < (m.unit === 'haldor' || m.unit === 'bors' ? 88 : B.PT.toHorse)) continue; const q = m.kind === 'horse' ? battle.horseOf(m.idx, s) : whereOf(m, s), d = hypot(q.x - x, q.z - z) - 1.5; if (d < w) { w = d; who = `${m.id}@${t.toFixed(2)}`; } }   // (the four who lead, once they ride the record)
      if (LINE.has(n)) for (const m of MEN) { if ((KIT_IDS.has(m.id) && skipOf(n, m.id, s)) || (OWN[n] ?? []).includes(m.id) || B.FIXED.includes(m.unit)) continue; const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null, q = h ?? whereOf(m, s);
        for (const k of [.25, .5, .75]) { const yy = y + (o.look.y - p.y - off[1]) * k; if (yy > (h ? 3.0 : 2.4)) continue; const d = hypot(q.x - x - (o.look.x - OX - x) * k, q.z - z - (o.look.z - OZ - z) * k) - (h ? 1.0 : .45); if (d < w) { w = d; who = `${m.id}@${t.toFixed(2)} (line)`; } } }
      if (y < 2.3) for (const [k, g] of GM.entries()) { const d = hypot(g.x - OX - x, g.z - OZ - z) - .75; if (d < w) { w = d; who = `gasp${k}@${t.toFixed(2)}`; } } }   // (and the three who gasp, the clip's own, where they stand)
    return { w, who }; };
  const OFFS = [[0, 0], [0, .5], [-.7, 0], [.7, 0], [-.7, .5], [.7, .5], [0, 1.0], [-1.4, .3], [1.4, .3], [-1.4, 1.0], [1.4, 1.0], [0, 1.6], [-2.2, .6], [2.2, .6], [-3, 1.0], [3, 1.0], [-2.2, 1.6], [2.2, 1.6], [0, 0, 1], [0, .3, 2], [-.7, .3, 1.2], [.7, .3, 1.2]], out = [];
  const SELF = new Set(['cut', 'leap', 'draw']);   // (B-27: these three choose their own place by what they see close)
  for (const sh of SHOTS) { const n = sh.name; if (!(n in BT0) || !CAMS[n]) continue; const cam = CAMS[n]; let best = null;
    for (const off of SELF.has(n) ? [[0, 0]] : OFFS) { const r = roomOf(n, cam, off); if (!best || r.w > best.r.w) best = { off, r }; if (r.w >= .3) break; }
    if (best.off[0] || best.off[1]) { const off = best.off; CAMS[n] = (t, k) => { const o = cam(t, k), d0 = o.look.clone().sub(o.pos), r = unit(-d0.z, d0.x), fw = unit(d0.x, d0.z), g = off[2] ?? 0; return { ...o, pos: o.pos.clone().add(V(r[0] * off[0] + fw[0] * g, off[1], r[1] * off[0] + fw[1] * g)) }; }; }
    out.push(`${n} ${best.r.w.toFixed(2)}${best.off[0] || best.off[1] ? ` moved [${best.off}]` : ''} ${best.r.who}`); }
  for (let i = 0; i < out.length; i += 5) console.info('clip15 B-27 lens room', out.slice(i, i + 5).join(' | ')); }
const shots = SHOTS.map(shot => ({ ...shot, cam: (t, k) => { { const nn = NEAR[shot.name] ?? .3; if (stage.camera.near !== nn) { stage.camera.near = nn; stage.camera.updateProjectionMatrix(); } } const o = CAMS[shot.name](t, k); if (o.lens) return o; const d = o.look.clone().sub(o.pos).normalize(); if (['trudge', 'flank'].includes(shot.name)) return Camera.fewSharp(o, [o.look.clone()], { behind: 2.5, share: .8 }); return Camera.deepLens(o, o.pos.clone().addScaledVector(d, FOCUS[shot.name] ?? 8), 8); } }));
// (2026-12-15, the cut rule (VANISH.md, the cut addendum): battle time never steps back at a cut unless the cut is to another place. Every cut's step, from the clocks as solved
//  (BT0 after the kits), is printed at load; a step back at a cut where the pop-in finder finds men in both frames is a fault)
const CUT_STEPS = SHOTS.slice(1).map((b, i) => { const a = SHOTS[i]; return { a: a.name, b: b.name, d: BT0[b.name] - (BT0[a.name] + b.at - a.at), at: b.at }; });
console.info('clip15 cuts (battle step at each cut, s): ' + CUT_STEPS.map(c => `${c.a}>${c.b} ${c.d >= 0 ? '+' : ''}${c.d.toFixed(2)}`).join(', '));
const SUBJ = Object.fromEntries(Object.entries({ d3: qd, f1: qd, f2: qd, f3: qd, gasp: trio, ha1: [haldor], ha2: [haldor, bors], sees: [corin], rip: [corin], c1: [corin], lu: [corin, lucian], res: [corin], c3: [corin], chg: [corin], thun: [corin], unc: ld, cho: ld, drm: ld, leap: lu, cut: [lu[0], bearer], rear: [haldor],
  rise: [riseF], meet: [MEET?.F7.yul, MEET?.F7.south3], struck: [MEET?.F7.south5], draw: [REN2?.f], felled: [trio[2]] }).map(([k, v]) => [k, v.filter(Boolean)]).filter(([, v]) => v.length));
const SPOT = { trudge: P(-5, F + 1.4, trudgeZ + .6), res: P(-28, F + 1, -12), gates: P(-12, F + 1.2, GATE_Z), thru: P(-6, F + 1.4, GATE_Z), rout: P(40, F + 1, 0), ...(MEET ? { wheel: P(MEET.XC + 20, F + 1.4, MEET.Z.yul), clash: P(MEET.XC, F + 1.4, MEET.Z.troop1) } : {}) };
const CLOSE = ['d3', 'f1', 'f2', 'f3', 'gasp', 'ha1', 'ha2', 'sees', 'c1', 'lu', 'c3', 'res', 'chg', 'drm', 'run3', 'thru', 'rise', 'meet', 'struck', 'draw', 'felled'];
const rig = createLookRig(stage, { default: 'natural' });
const litShots = rig.shots(shots.map(sh => ({ ...sh, look: { name: 'natural', time: 'day', sun: SUN, subject: SUBJ[sh.name] ?? SPOT[sh.name], sources: [], close: CLOSE.includes(sh.name), exposure: .96 } })));
// the light: clip 12's dawn, its shadows kept on what each shot looks at (keys of this page's own, in its memory only, as clip12/sets.js makes its three)
const MIST = { fogNear: 34, fogFar: 250, horizon: 0xe4ddd2 }, keyAt = (n, x, z, shadow) => { K.SCENE_LIGHT[n] = { focus: at(x, 4, z), ...MIST, shadow }; return n; };
const kMud = keyAt('e2L15Mud', gc[0], gc[1], 30), kDrum = keyAt('e2L15Drum', -20, 3, 30), kRow = keyAt('e2L15Row', -31, 2, 34), kWall = keyAt('e2L15Wall', -14, -4, 60), kRun = keyAt('e2L15Run', RUN.c[0] + 4, RUN.c[1], 34), kRout = keyAt('e2L15Rout', 50, 0, 70), kCut = keyAt('e2L15Cut', CUT.v[0], CUT.v[1], 30);
const kRise = RISE ? keyAt('e2L15Rise', RISE.m && battle.horseOf(RISE.m.idx, RISE.tp).x, battle.horseOf(RISE.m.idx, RISE.tp).z, 30) : kRow, kMeet = MEET ? keyAt('e2L15Meet', MEET.XC, (MEET.Z.troop0 + MEET.Z.ren) / 2, 44) : kRout, kFell = keyAt('e2L15Fell', GSPOT.c[0], GSPOT.c[1] + 4, 34);
const LKEY = { d3: 'e2LsKing', f1: 'e2LsKing', f2: 'e2LsKing', f3: 'e2LsKing', ha1: 'e2LsKing', ha2: 'e2LsKing', rear: 'e2LsKing', gasp: kMud, trudge: kMud, sees: kDrum, rip: kDrum, c1: kDrum, lu: kDrum, c3: kDrum, chg: kDrum, thun: kDrum, res: kDrum, unc: kRow, cho: kRow, drm: kRow, leap: kRow, gates: kWall, thru: kWall, cut: kCut, run3: kRun, rout: kRout,
  rise: kRise, wheel: kMeet, meet: kMeet, clash: kMeet, struck: kMeet, draw: kFell, felled: kFell, chase: kRout };
let lkey = null; const light = (site, t) => { const k = LKEY[shotAt(t).name]; if (k !== lkey) { lkey = k; K.applyLight(stage, LIGHT_DAWN, k); } };

for (const f of NEWFIGS) if (!ARCHERS.includes(f) && !cast.includes(f)) cast.push(f);   // (the new riders compacted with the cast; the two archers keep their bows' own parts)
compactCast(cast, { skipHidden: true });
const UNUSED = new Set([...(RISE ? [] : [lu[1]]), ...(MEET ? [] : [lu[2]])]); for (const f of UNUSED) f.visible = false;
SPREADS.trudge = (() => { const a = BT0.trudge, b = a + lenOf('trudge'), TR = TRUDGE.trio.map(m => m.id), LENS = { id: 'the lens' }, camS = new Map();
  const lensOf = s => { let c = camS.get(s); if (!c) { const o = CAMS.trudge(SH.trudge + (s - a), 0); c = { p: [o.pos.x - OX, o.pos.z - OZ], u: unit(o.look.x - o.pos.x, o.look.z - o.pos.z) }; camS.set(s, c); } return c; }, lensAt = s => lensOf(s).p;
  const inView = (q, s) => { const { p, u } = lensOf(s), dx = q[0] - p[0], dz = q[1] - p[1], al = dx * u[0] + dz * u[1]; return al > .3 && al < 25 && abs(-dx * u[1] + dz * u[0]) < al * .73 + .6; };   // (33 degrees each side, and a body's width)
  const dL = m => { let d = 99; for (const s of [a, (a + b) / 2, b]) { const w = battle.state(m.idx, s), l = lensAt(s); d = min(d, hypot(w.x - l[0], w.z - l[1])); } return d; }, near = MEN.filter(m => !B.FIXED.includes(m.unit) && dL(m) < 28), off = new Map();
  for (const m of near) if (m.kind !== 'horse' && !TR.includes(m.id) && dL(m) < 22) off.set(m.id, [0, 0, 0, 0]);   // (his step at the shot's first frame and at its last, between them in line: a drift of at most 0.3 m in the 2.6 s)
  const base = new Map(), at = (m, s) => { let M = base.get(s); if (!M) base.set(s, M = new Map()); let r0 = M.get(m.id);   // (the record's places, once a time)
    if (!r0) { const h = m.kind === 'horse' ? battle.horseOf(m.idx, s) : null, q = h ?? battle.state(m.idx, s);   /* (where the army draws him: r3d) */ r0 = [q.x, q.z, h ? 1.425 : .475, h ? true : alive(m, s)]; M.set(m.id, r0); }
    const o = off.get(m.id), k = (s - a) / (b - a); return [r0[0] + (o ? o[0] + (o[2] - o[0]) * k : 0), r0[1] + (o ? o[1] + (o[3] - o[1]) * k : 0), r0[2], !!o, r0[3]]; };
  const pairs = (Ss, fn, all = false) => { for (const s of Ss) { const P = near.map(m => [m, at(m, s)]).filter(([, p]) => p[4]), l = lensAt(s); P.push([LENS, [l[0], l[1], 3.5, false, true]]); P.sort((p, q) => p[1][0] - q[1][0]);
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length && P[j][1][0] - P[i][1][0] < 3.5; j++) if (all || P[i][1][3] || P[j][1][3]) fn(P[i], P[j], s); } };
  let seen = 0; const least = Ss => { let w = 9, who = '', lw = 9; const V0 = new Set(), under = new Set(); pairs(Ss, ([mi, p], [mj, q], s) => { if (!(mi === LENS || inView(p, s)) || !(mj === LENS || inView(q, s))) return; V0.add(mi.id); V0.add(mj.id); const d = hypot(p[0] - q[0], p[1] - q[1]); if (mi === LENS || mj === LENS) { lw = min(lw, d); return; }
    if (p[2] > 1 && q[2] > 1) return; if ((p[2] > 1 || q[2] > 1 ? d - .5 : d) < .9) under.add(mi.id + '/' + mj.id); const g = p[2] > 1 || q[2] > 1 ? d - .5 : d; if (g < w) { w = g; who = `${mi.id}/${mj.id}@${s.toFixed(1)}`; } }, true); seen = V0.size - 1; return { w, who, lw, n: under.size }; };
  const every = Array.from({ length: 27 }, (_, i) => a + (b - a) * i / 26), before = least(every);
  for (let it = 0; it < 200; it++) { let moved = 0;
    pairs(every, ([mi, p], [mj, q], s) => { if ((mi === LENS && !inView(q, s)) || (mj === LENS && !inView(p, s))) return; const D = p[2] + q[2] + .03, dx = p[0] - q[0], dz = p[1] - q[1], d = hypot(dx, dz); if (d >= D) return;
      const ux = d > 1e-3 ? dx / d : 1, uz = d > 1e-3 ? dz / d : 0, oi = off.get(mi.id), oj = off.get(mj.id), e = (D - d) * (oi && oj ? .5 : 1), k = (s - a) / (b - a), g = (1 - k) ** 2 + k * k, w0 = (1 - k) / g, w1 = k / g;
      if (oi) { oi[0] += ux * e * w0; oi[1] += uz * e * w0; oi[2] += ux * e * w1; oi[3] += uz * e * w1; p[0] += ux * e; p[1] += uz * e; } if (oj) { oj[0] -= ux * e * w0; oj[1] -= uz * e * w0; oj[2] -= ux * e * w1; oj[3] -= uz * e * w1; q[0] -= ux * e; q[1] -= uz * e; } moved++; });
    for (const o of off.values()) { let mx = (o[0] + o[2]) / 2, mz = (o[1] + o[3]) / 2, dx = o[2] - o[0], dz = o[3] - o[1]; const n = hypot(mx, mz), dn = hypot(dx, dz); if (n > 2) { mx *= 2 / n; mz *= 2 / n; } if (dn > .6) { dx *= .6 / dn; dz *= .6 / dn; }
      o[0] = mx - dx / 2; o[1] = mz - dz / 2; o[2] = mx + dx / 2; o[3] = mz + dz / 2; }
    if (!moved) break; }
  const after = least(every); let most = 0; for (const o of off.values()) most = max(most, hypot(o[0], o[1]), hypot(o[2], o[3]));
  console.info(`clip15 B-27 trudge spread: ${off.size} men within 22 m of the lens (not the three it follows), each moved by a step of at most ${most.toFixed(2)} m that drifts at most 0.6 m in the shot; of the ${seen} in its frames, least centre gap (to a horse, 0.5 m less) ${before.w.toFixed(2)} m (${before.who}; ${before.n} pairs under 0.9 m) before, ${after.w.toFixed(2)} m (${after.who}; ${after.n} pairs) after, every 0.1 s; the nearest in the frame to the lens ${before.lw.toFixed(2)} m before, ${after.lw.toFixed(2)} m after`);
  return { a, b, off }; })();
EVERY = [...cast.filter(f => !UNUSED.has(f)), ...ARCHERS, hHa, hBo, hLu, hCo, hCut, ...NEWHORSES];
scene.updateMatrixWorld(true); for (const o of EVERY) trimShadows(o);
// (B-27: the new shots' sounds on the clip times the kits solved: each event in the shot that shows it)
const clipIn = (bt, ...names) => { for (const n of names) { const c = SH[n] + bt - BT0[n]; if (c >= SH[n] - 1e-3 && c < SH[n] + lenOf(n)) return +c.toFixed(3); } return null; };
const AT = { rise: RISE ? clipIn(RISE.tp, 'rise') : null,
  ...(MEET ? { blowA: clipIn(MEET.blow7a.tc, 'meet', 'clash'), landA: clipIn(MEET.fall7a.land, 'clash', 'meet'), blowC: clipIn(MEET.blow7c.tc, 'clash', 'struck'), landC: clipIn(MEET.fall7c.land, 'clash', 'struck'), rel7: clipIn(MEET.REL7, 'clash', 'struck'), hit7: clipIn(MEET.TH7, 'clash', 'struck'), hit7s: clipIn(MEET.TH7, 'struck'), landD: clipIn(MEET.fall7d.land, 'struck') } : {}),
  ...(REN2 ? { rel2: clipIn(REN2.REL, 'draw', 'felled') ?? +(SH.felled - .2).toFixed(3), hit2: clipIn(REN2.TH, 'felled'), land2: clipIn(REN2.TH + .2 + 22 * F_, 'felled') } : {}) };
console.info('clip15 B-27 sound times', JSON.stringify(AT));
const SOUND = makeSound(AT);
const soundtrack = (opts = {}) => mixClip({ frames: FRAMES, fps: FPS, lines: LINES, sound: SOUND, seed: 1515, ...MIX, ...opts });
await director.mount({ shots: litShots, light, directors, soundtrack, wavBase64, reset() {} });
// the solids check's blocks pass (as clip 12's): nobody of the cast stands in a block
const PASS = new Set(['TORCH', 'WALL_TORCH', 'LANTERN', 'IRON_BARS', 'GLASS', 'SHORT_GRASS', 'TALL_GRASS', 'DEAD_BUSH', 'WATER'].map(k => BLOCKS[k]).filter(Boolean));
async function checkBlocks({ from = 0, to = END, step = 1 / 12, times } = {}) {
  const found = [], Bx = new T.Box3(), Mx = new T.Box3(), Sz = new T.Vector3(), shown = o => { for (; o; o = o.parent) if (o.visible === false) return false; return true; };
  const solid = (x, y, z) => { const id = stage.world.getVoxel(Math.floor(x), Math.floor(y), Math.floor(z)); return id && !PASS.has(id); };
  const body = a => { Bx.makeEmpty(); a.traverse(o => { if (o.isMesh && shown(o) && !o.material?.transparent && !o.isPoints) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); Bx.union(Mx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); if (Bx.isEmpty()) return null; return Bx.clone().expandByVector(Bx.getSize(Sz).multiplyScalar(.12).negate()); };
  const ts = Array.isArray(times) && times.length ? times : Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => +(from + i * step).toFixed(4));
  for (let i = 0; i < ts.length; i++) { const t = ts[i]; window.pilot.renderFrame(t); scene.updateMatrixWorld(true);
    for (const a of EVERY) { if (!shown(a)) continue; const b = body(a); if (!b) continue; const lo = b.min, hi = b.max, h = hi.y - lo.y; let hit = null;
      for (const fx of [.3, .5, .7]) for (const fy of [.3, .55, .8]) for (const fz of [.3, .5, .7]) { const x = lo.x + (hi.x - lo.x) * fx, y = lo.y + h * fy, z = lo.z + (hi.z - lo.z) * fz; if (!hit && solid(x, y, z)) hit = [x, y, z].map(v => +v.toFixed(1)); }
      if (hit) found.push([a.name, 'a block', t, hit]); }
    if (i % 24 === 0) await new Promise(r => setTimeout(r, 0)); }
  const out = []; for (const [what, through, t, atp] of found) { const last = !times && out.findLast(o => o.what === what); if (last && t - last.to <= step * 1.5) last.to = t; else out.push({ what, through: `${through} at ${atp}`, from: t, to: t }); }
  return out.sort((x, y) => x.from - y.from);
}
// the drums, handed over to film/scripts/check-film-drums.mjs (cineDrum auditDrumming: each stroke on its sound, the stick on the skin, a rebound, a whip, nobody in step)
const checkDrums = async () => DR.auditDrumming({ drummers: [...QDR, warden, ...LDR.map(L => L.d)], pose: t => { window.pilot.renderFrame(t); scene.updateMatrixWorld(true); },
  spans: { ...Object.fromEntries(qd.map(f => [f.name, [[0, SH.trudge]]])), corin: [[SH.thun, SH.cho]], ...Object.fromEntries(ld.map(f => [f.name, [[SH.cho, SH.leap], [SH.drm, SH.gates]]])) } });
const clipT = (name, bt) => SH[name] + (bt - BT0[name]);
Object.assign(window.pilot, { checkSolids: checkBlocks, checkDrums, solidsAllow: [{ a: 'luMan0', b: 'qiBearer', from: T1 - .3, to: SH.wheel, why: 'the cut: the blade lies in his chest (sword-fight S10)' },
  ...(MEET ? [{ a: 'm7south4', b: 'm7troop1', from: clipT('clash', MEET.blow7c.tc) - .1, to: clipT('clash', MEET.blow7c.tc) + .3, why: 'act VII 7c: the blade 3-7 cm in his body (solveBlow)' }] : [])], cast, fps: FPS, sound: SOUND, compact: compactPilot(), times: E, shotsList: SHOTS,
  debug: { stage, sets, battle, haldor, bors, lucian, corin, qd, trio, lu, ld, bearer, horses: { hHa, hBo, hLu, hCo }, armies: ARMIES, lists: LISTS, bodies, pH, pC, cams: CAMS, fixed, btOf, picks: { GSPOT, RUN, CUT, trudgeZ, leapZ, cutSide, RISE, KIT: [...KIT_IDS] }, meet: MEET, ren2: REN2, cutM, drummers: { QDR, warden, LDR } } });
