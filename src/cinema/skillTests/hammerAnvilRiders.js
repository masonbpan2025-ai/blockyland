// The riders the lens comes close to in the army-rush-battle skill test, on full mounts (round 04, critic 1's F3). The
// battle (cineArmyBattle.js) draws its horses as copies of one baked stride; the horse kit says what a charge for this
// skill is (HORSE_RIDING.md section 7: "the front rank as real riders ... the far ranks as cheaper copies"). So in each
// shot where a rider is large in the frame, the riders the lens sees largest are played by a pool of full mounts (the
// game's horse of cineRide.createRideHorse and a cast rider seated by cineRide.createMount), each on its own copy's track
// from the battle's record (sampled every 0.2 s and laid as a cineRide.ridePath, as hammerAnvilJoust.js lays the
// champions'), and that copy is left out while it stands in. A full mount has what a copy has not: the turn's lean (the
// path's roll), the rider's lean by gait and his seat, the gait's own footfalls with a blend between gaits, the reins,
// and dust at every hoof (cineRide.dustEvents).
//
//   createRiders({ battle, pools: { qi: [{ horse, rider }], rd: [...] }, groundAt, pose, hidden })
//     .pick({ id: shot, from, to, cam, units, n, side, exclude })   the n riders of these units the lens sees largest
//     .assign({ id: man, side, from, to, hands, extra, carry })      a rider of the battle played by a mount of the pool
//     .draw(t)   every mount whose window holds t, ridden; the rest hidden
//     .dust(amount) -> dust events of every assigned mount over its window; .audit() -> auditRide's mounts
import * as T from 'three';
import * as R from '../cineRide.js';
import { cutPoses } from './hammerAnvilJoust.js';

const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return (h >>> 0) / 4294967296; };

export function createRiders({ battle, pools, groundAt = () => 3, pose, hidden = [], step = .2, coatOf = null }) {   // (coatOf(id): the coat of a rider's copy; a pool entry's `coat`)
  let now = 0;
  const poser = fig => q => { const { x, z, yaw, ...rest } = q; pose(fig, { x, z, yaw, phase: 0, stride: 0 }, now, rest); };
  for (const side of Object.keys(pools)) for (const p of pools[side]) { p.mount = R.createMount(p.horse, p.rider, poser(p.rider)); p.horse.visible = p.rider.visible = false; }
  /** A rider's track from the battle's record: his horse every `step` s (its own place, after the battle kept it out of the others). */
  const track = (id, a, b) => { const keys = []; for (let t = a; t <= b + 1e-6; t += step) { const w = battle.horseOf(id, t); keys.push([+t.toFixed(3), w.x, w.z]); } return keys; };
  const assigned = [];
  const busy = (side, k, a, b) => assigned.some(q => q.side === side && q.k === k && q.from < b && a < q.to);   // (a mount of the pool may play another rider in the next shot: the cut hides the change)
  /** Is a rider in his saddle (and not told to anyone else) all through [a, b]? */
  const free = (id, a, b) => { if (assigned.some(q => q.id === id && q.from < b && a < q.to)) return false; for (let t = a; t <= b + 1e-6; t += .1) if (!battle.horseOf(id, t).ridden) return false; return true; };
  function assign({ id, side, from, to, hands = 'left', extra = null, carry = true, pre = 1.2, post = .8, keys = null, skids = [], rears = [], coat = 'prefer' }) {   // (coat: 'strict' takes only a mount of the copy's coat; 'prefer' another if none is free)   // (keys: a route of its own in place of the copy's track, e.g. a pull-up and a rear; skids, rears: cineRide.ridePath's)
    const want = coatOf?.(id), pool = pools[side], same = pool.findIndex((p, i) => !busy(side, i, from, to) && (!want || !p.coat || p.coat === want));
    const k = same >= 0 || coat === 'strict' ? same : pool.findIndex((p, i) => !busy(side, i, from, to)); if (k < 0) return null;
    const opts = { groundAt, horse: pool[k].horse, phase: hash(id), tempo: .95 + .1 * hash(id + 't'), skids, rears }, path = R.ridePath(keys ?? track(id, from - pre, to + post), opts);
    hidden.push({ id, from, to });
    const a = { id, side, k, from, to, path, hands, extra, carry, opts, own: null, ...pool[k] };
    assigned.push(a); return a;
  }
  /** Score each living rider of `units` by how large the lens sees him over the shot (his height over his distance, inside the frame). */
  function pick({ from, to, cam, units, n = 4, side, exclude = [], minShare = .08 }) {
    const moving = id => { let n = 0, k = 0; for (let t = from; t < to; t += .2, k++) { const h = battle.horseOf(id, t); if ((h.speed ?? 0) > 3) n++; } return n * 2 > k; };   // (round 05: a standing full mount is a statue, the ride kit has no idle: the copies, which shift their weight, stand in)
    const men = battle.men.filter(m => units.includes(m.unit) && m.kind === 'horse' && !exclude.includes(m.id) && free(m.id, from - .05, to) && moving(m.id));
    const score = new Map(men.map(m => [m.id, 0]));
    for (let t = from; t < to; t += .1) {
      const c = cam(t), f = c.look.clone().sub(c.pos).normalize(), tv = Math.tan(c.fov * Math.PI / 360), th = tv * 16 / 9, rt = new T.Vector3(-f.z, 0, f.x).normalize();
      for (const m of men) { const h = battle.horseOf(m.idx, t), d = new T.Vector3(h.x - c.pos.x, groundAt(h.x, h.z) + 1.3 - c.pos.y, h.z - c.pos.z), along = d.dot(f); if (along < 1) continue;
        const lat = Math.abs(d.dot(rt)) / along; if (lat > th * 1.15) continue; const share = 2.75 / (2 * along * tv); if (share < minShare) continue; score.set(m.id, score.get(m.id) + Math.min(share, 1.5)); }
    }
    const out = []; for (const [id] of [...score.entries()].filter(([, s]) => s > 0).sort((p, q) => q[1] - p[1])) { if (out.length >= n) break; const a = assign({ id, side, from, to, coat: 'strict' }); if (a) out.push(a); }
    return out;   // (the largest riders that a mount of their copy's coat is free for)
  }
  function draw(t) {
    now = t;
    for (const side of Object.keys(pools)) for (const p of pools[side]) p.horse.visible = p.rider.visible = false;
    for (const a of assigned) {
      if (t < a.from || t >= a.to) continue;
      a.horse.visible = a.rider.visible = true;
      const st = a.path.at(t); a.horse.pose(st);
      if (a.own) { a.own(t, st); continue; }   // (The Hammer and Anvil: a rider who falls, or anyone a set piece poses itself: hammerAnvilClash.js)
      // (a sword carried up before the sword shoulder, its blade up: the horse test's carry before a blow from the saddle, cutPoses' carry. cineRide.armedCarry
      // put the fist there and left the wrist to the rig: the blade hung down along the horse's neck, hold b1's frames)
      const ex = a.extra ? a.extra(t, st) : a.carry && a.hands === 'left' ? (a.carryPose ??= cutPoses(a.rider, [1, 0, 0]).carry) : {};
      const q = a.mount.keys(st, { path: a.path, hands: a.hands, extra: ex });
      a.mount.put(q);
    }
  }
  const dust = (amount = 1) => assigned.flatMap(a => R.dustEvents(a.path, { from: a.from - .3, to: a.to, amount }));
  const audit = () => assigned.map(a => ({ name: `${a.id} (full mount ${a.side} ${a.k})`, horse: a.horse, rider: a.rider, from: a.from, to: a.to - 1 / 30, hands: a.hands === 'left' ? 'left' : a.hands }));
  /** (The Hammer and Anvil) Lay an assignment's path again on other keys, with the options it was made with (a set piece's solve moves a rider's line). */
  const repath = (a, keys) => { a.path = R.ridePath(keys, a.opts); return a; };
  return { assign, pick, draw, dust, audit, assigned, pools, free, track, repath };
}
