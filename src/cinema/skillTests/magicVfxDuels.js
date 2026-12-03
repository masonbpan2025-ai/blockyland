// Round 11 of the magic-vfx test (the skill-parity loop, outputs/skill-tests/SKILL-PARITY-LOOP.md, rule 4; the user, 2026-12-01:
// "Looking at the zoomed in sword fight, they are also not as good as those in the sword fight skill tests. You should really use the
// skills better"). Round 10 re-typed the close fights step by step from the test (magicVfxMoves bout): both critics still found them
// below it (the lens turned to the winner's back, a clinch, a fall played after the slow motion, no sword let go, no pair behind).
// One failed fix, so the method changes: THE CLOSE FIGHTS ARE THE SWORD-FIGHT TEST'S OWN, as army-rush-battle's round 08 plays them
// (armyRushBattleDuels.js): each pair plays acts of that test by its own moves (swordFightMoves.createMoves: the same cuts, parries,
// stands, footwork, falls, the sword let go, the same lenses), solved at the test's origin and then put on the field (the transform
// is in the pose callback and the lenses only), on the battle's clock:
//   duel   Ally 7 and Bog 7: act II's clash run (S3: three cuts on three parries), then act V (S9 the duck, S10 the cut across his
//          chest in the test's slow motion, down where he stands, his sword out of his hand)
//   board  Balin and Bog 1: act III (S6 his cut across the board, a level cut leant out of, a sweep on the board; S7 the bash, the
//          kick that throws him 2.6 m onto his back); before it, behind the duel, act II's bind and thrust
//   behind Ally 2 and Bog 12: act II on its own clock, the pair that fights behind the board's shots (two pairs and a fifth man)
// Each pair is the test's two: "balin" (a man of the alliance, his sword in his right hand) and "raider" (a man of Chu with his sword
// in his LEFT hand and no board, so both blades are on the lens's side, as in the test).
//   createDuel({ id, q, r, at: [x, z], th, acts: [the test's acts it plays], from (battle time it is first shown), segs: [{ from (film time),
//     act (or none: by the scene time), off (scene time = battle time - off) }] }, { GY, pose })
//     -> { id, q, r, MV, toW, vW, act(t), tau(b, t), pose(b, t), cam(name), heads(b, t), where(b, t) -> { a, b }, drop, ... }
import * as T from 'three';
import { createMoves } from './swordFightMoves.js';
import { T as AT } from './swordFightStory.js';

const F = 1 / 30;
const V = (x, y, z) => new T.Vector3(x, y, z);
/** The test's own times (its film clock before act V's slow motion is its scene clock): the shots the film takes from it. */
export const SW = {
  clashA: 6.2667, clashB: 6.8333, apart: 7.3333, bind: 7.7333, off: 8.3667, thrust: 8.8667,   // act II: f2(80), f2(97), f2(112), f2(124), f2(143), f2(158)
  block: 11.2, lean: 12.0, sweep: 12.5333, bash: 13.0667, kick: 13.5333, up3: 14.3333, // act III: f3(30) .. f3(124)
  duck5: 21.5333, cut5: 22.1667, cut: 22.4, slow5: 22.4333,                         // act V: f5(46), f5(65), T_CUT, T_CUT + F
};
/** Which act of the test a scene time is in. */
export const actOf = s => (s < AT.duel ? 'swing' : s < AT.shield ? 'duel' : s < AT.oneShot ? 'shield' : s < AT.down ? 'oneShot' : 'down');

export function createDuel(spec, { GY = 4, pose, film = null }) {
  const { id, q, r, th } = spec, c = Math.cos(th), s = Math.sin(th);
  let P = null, NOW = 0, SH = [0, 0];   // (SH: the shift of the segment being posed: an act played a little aside, so the pair does not jump at the cut between two acts)
  // (the pose callback: the test's own while it solves its stands at its origin; the field's place after, posed at the film's time)
  const poseK = (fig, w, t, k) => (P ? pose(fig, { ...w, x: P[0] + SH[0] + w.x * c + w.z * s, z: P[1] + SH[1] - w.x * s + w.z * c, yaw: (w.yaw ?? 0) + th }, NOW, k) : pose(fig, w, t, k));
  const MV = createMoves({ balin: q, raider: r }, { GY, pose: poseK });
  P = spec.at;
  const shOf = g => g?.shift ?? [0, 0];
  const toW = (x, z, sh = [0, 0]) => [P[0] + sh[0] + x * c + z * s, P[1] + sh[1] - x * s + z * c];
  const vW = (p, sh) => { const [x, z] = toW(p.x, p.z, sh); return V(x, p.y, z); };
  const segOf = t => { let g = spec.segs[0]; for (const x of spec.segs) if (t >= x.from - 1e-6) g = x; return g; };
  /** The test's scene time at battle time b, film time t (the segment the film time is in). */
  const tau = (b, t) => b - segOf(t).off;
  const actAt = (b, t) => spec.segs.length > 1 || !spec.segs[0].act ? (segOf(t).act ?? actOf(tau(b, t))) : spec.segs[0].act;
  const shieldOn = sc => sc >= AT.shield && sc < AT.oneShot;
  /** Pose the pair at battle time b (film time t). */
  const poseAt = (b, t, { hold = Infinity } = {}) => {
    NOW = t; SH = shOf(segOf(t)); const sc = Math.min(tau(b, t), hold), act = segOf(t).act ?? actOf(sc);
    MV.direct[act](MV.warp.film(sc));
    if (q.props.shield) q.props.shield.visible = act === 'shield' && shieldOn(sc);
    if (r.props.weapon && MV.drops[0]) r.props.weapon.visible = !(act === 'down' && sc >= MV.drops[0].at);
    return sc;
  };
  /** The test's lens `name` at film time t, battle time b (its own clock: the test's film time of the pair's scene time), on the field. */
  const camOf = name => (t, k, b) => { const cam = MV.cams[name]; const tc = MV.warp.film(tau(b, t)); const o0 = cam(tc, k); if (!o0?.pos) return o0; const sh = shOf(segOf(t)), o = { ...o0, pos: vW(o0.pos, sh), look: vW(o0.look, sh) }; delete o.lens; return o; };
  /** Where the two stand (field), from the test's marks (not the figures: a lens is asked before they are posed). */
  const where = (b, t) => { const tc = MV.warp.film(tau(b, t)), sh = shOf(segOf(t)), a = MV.marks.whereA(tc), bb = MV.marks.whereB(tc), [ax, az] = toW(a.x, a.z, sh), [bx, bz] = toW(bb.x, bb.z, sh); return { a: { x: ax, z: az, yaw: (a.yaw ?? 0) + th }, b: { x: bx, z: bz, yaw: (bb.yaw ?? 0) + th } }; };
  const heads = (b, t, up = 1.72) => { const w = where(b, t); return [V(w.a.x, GY + up, w.a.z), V(w.b.x, GY + up, w.b.z)]; };
  /** The test's blows and its sword let go, in battle time (scene time + the segment's offset that plays it). */
  // (a moment of the test played by the segment whose act it is in, and only while that segment is on the film: a cut of act II after the duel has gone to act V is never seen)
  const offFor = sc => { if (!spec.acts.includes(actOf(sc))) return null; for (const g of spec.segs) { const a = g.act ?? actOf(sc); if (actOf(sc) !== a) continue; if (film) { const ft = film(sc + g.off); if (segOf(ft) !== g) continue; } return g.off; } return null; };
  const segFor = sc => spec.segs.find(g => g.off === offFor(sc)) ?? null;
  const blows = MV.blows.map(x => { const off = offFor(x.at); return off === null || x.at + off < (spec.from ?? -Infinity) ? null : { ...x, lands: x.on !== 'air', at: x.at + off, point: x.point ? (([px, py, pz]) => { const [wx, wz] = toW(px, pz, shOf(segFor(x.at))); return [wx, py, wz]; })(x.point) : null, dir: x.dir ? [x.dir[0] * c + (x.dir[2] ?? 0) * s, x.dir[1], -x.dir[0] * s + (x.dir[2] ?? 0) * c] : x.dir }; }).filter(Boolean);
  const drop = MV.drops[0] && offFor(MV.drops[0].at) !== null ? { ...MV.drops[0], at: MV.drops[0].at + offFor(MV.drops[0].at), scene: MV.drops[0].at, dir: [MV.drops[0].dir[0] * c + MV.drops[0].dir[1] * s, -MV.drops[0].dir[0] * s + MV.drops[0].dir[1] * c] } : null;
  // (the falls' and the kick's dust, where they are on the field and when on the battle's clock)
  const events = MV.events.map(e => { const off = offFor(e.t); if (off === null || e.t + off < (spec.from ?? -Infinity)) return null; const [x, z] = toW(e.at[0], e.at.length === 3 ? e.at[2] : e.at[1], shOf(segFor(e.t))); return { ...e, t: e.t + off, at: [x, e.at.length === 3 ? e.at[1] : GY, z], dir: e.dir ? [e.dir[0] * c + e.dir[1] * s, -e.dir[0] * s + e.dir[1] * c] : e.dir }; }).filter(Boolean);
  /** Battle time of a scene time of the test (the segment that plays its act). */
  const battleOf = sc => { const off = offFor(sc); return off === null ? null : sc + off; };
  return { id, q, r, MV, toW, vW, tau, act: actAt, pose: poseAt, cam: camOf, where, heads, blows, events, drop, spec, times: MV.times, battleOf };
}
