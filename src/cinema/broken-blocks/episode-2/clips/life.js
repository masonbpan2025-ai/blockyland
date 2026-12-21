// Nobody in the picture is a statue (B-42, the scout's FROZEN; the user, 2026-12-17, on clip 24's raiders on the ladder: "a bunch of raiders on the
// ladder not moving. Just don't show them."). The sweep found copies of the crowd standing still for 1-2.6 s in clips 13-15 (copyPose's breath moves
// a standing copy's sword arm alone, on the battle's clock, which some shots hold), and two of Luvale's drummers at rest in clip 15.
// copyLife: the crowd kit's own standing life (cineCrowdShots.js standing(): copyPose's weight and breath, and its slow look about, headYaw) on the FILM's
// clock, with the acting kit's breath (cineActing.js idle: "never parked") on his lean, which turns the copy's whole body about its feet (cineArmy's
// root), so every piece of him lives; copyPose's own breath is slow (a 5 s cycle) and leaves his legs and trunk within 0.2 degrees for 1.4 s at its turns.
// bodyLife: idle(seed) itself, its trunk and head only (never the arms: a drummer's sticks stay where the drumming kit puts them), laid over a
// figure's held pose, as clip 12's wallPose lays it (the DRUMMING test has no life of its own for a drummer between phrases: the kit rests him).
import { idle } from '../../../cineActing.js';
import { standing } from '../../../cineCrowdShots.js';

const UNITS = new Map(), IDLES = new Map();
const unitOf = i => { let u = UNITS.get(i); if (!u) UNITS.set(i, u = { slots: [{ id: 'life' + i, seed: i, phase0: 0, right: 0, back: 0, tall: 1 }], anchor: [0, 0], facing: [0, -1] }); return u; };
const idleOf = i => { let f = IDLES.get(i); if (!f) IDLES.set(i, f = idle(i, { base: {}, energy: .25, arms: 0, kinds: ['glance'] })); return f; };
const seedOf = e => { if (Number.isFinite(e.idx)) return e.idx; let h = 7; for (const c of String(e.key ?? '')) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };
/** copyLife(list, t): the entries a crowd army draws, each standing copy (not down, not in a blow) given the crowd kit's standing life at film time t. */
export function copyLife(list, t) {
  for (const e of list) {
    if (!e || e.dead > 0 || e.attack > 0) continue;
    const i = seedOf(e), s = standing(unitOf(i), t)[0], s0 = standing(unitOf(i), 0)[0], b = idleOf(i)(t);
    e.lean = (e.lean ?? 0) + (s.lean - s0.lean) + (b.lean ?? 0); e.headYaw = (e.headYaw ?? 0) + s.headYaw; e.headPitch = (e.headPitch ?? 0) + (b.headPitch ?? 0);
  }
  return list;
}
const KEYS = ['spine', 'lean', 'shrugR', 'shrugL', 'headPitch', 'headYaw', 'headRoll', 'tilt', 'twist'];
/** bodyLife(seed, o) -> (q, t) => q: idle(seed)'s trunk and head (small: energy 0.25, its glance only) added to a pose's keys at film time t. */
export function bodyLife(seed, o = {}) {
  const f = idle(seed, { base: {}, energy: .25, arms: 0, kinds: ['glance'], ...o });
  return (q, t) => { const d = f(t); for (const k of KEYS) if (typeof d[k] === 'number') q[k] = (q[k] ?? 0) + d[k]; return q; };
}
/** standHorse(list, t): a riderless horse at a stand (not striding, not galloping, not down) blows: its forehand lifts on each breath, up to 0.8 degrees
 *  about its hind hooves (cineArmy's own `rear`), at the acting kit's breathing rate (idle: 0.32-0.41 a second), each horse his own. Hand-made (I15-38 in
 *  ../INVENTIONS.md): the crowd kit's horse has no life of its own at a stand (horseGait is a gait: a horse whose stride is 0 is a statue), and the
 *  scout counted these horses, their heads high, among the men who stand frozen (clips 13-15: every one of their "frozen copies" but two was a fallen
 *  rider's horse). */
export function standHorse(list, t) {
  for (const e of list) {
    if (!e || e.dead > 0 || (e.stride ?? 0) > .1 || (e.gallop ?? 0) > 0) continue;
    const i = seedOf(e), w = (.32 + .09 * ((i * .618) % 1)) * 2 * Math.PI, ph = ((i * .377) % 1) * 2 * Math.PI;
    e.rear = (e.rear ?? 0) + .014 * (.5 + .5 * Math.sin(t * w + ph));
  }
  return list;
}
