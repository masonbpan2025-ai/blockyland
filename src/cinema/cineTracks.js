// A film's edit as data: the shot list (cameras, lenses, focus pulls) and animation tracks (keyframed pose values per
// actor), kept in a JSON file beside the film and edited in the studio (cineStudio.js, any film page with ?studio).
//
// {
//   "shots": [{ "at": 4, "scene": "day", "name": "The swing", "dissolve": 1,
//               "lens": { "fstop": 2.8, "focus": "hero" },
//               "cam": { "from": { "pos": [3.6, 5.1, 5.2], "look": [2.9, 5.15, 0.4], "fov": 36 }, "to": { ... } } }],
//   "tracks": { "hero": { "headYaw": [[8.6, 0, "smooth"], [9.2, -1], [10.5, -1]] } }
// }
//
// A camera is either `from`/`to` (moved across the shot on the director's eased clock, like cams.move) or `keys`:
// [{ t, pos, look, fov }] at film times, passed through smoothly (Catmull–Rom). `look` is a point, an actor's name (their
// head) or { actor, offset }. A lens's `focus` is blocks from the camera, an actor's name, a point, or a pull:
// { pull: [from actor, to actor], from: t0, to: t1 }.
//
// A track is a list of keys [t, value, ease?] for one pose key (anything pose() takes: lean, armR: [x, z], kneeL, spine,
// headYaw, crouch, squash ...). It overrides what the film's code sets, from its first key to its last, and nothing
// outside that span. The ease of a key shapes the way to the next one: linear, smooth, in, out or step.
import * as T from 'three';

export const EASES = {
  linear: u => u,
  smooth: u => u * u * (3 - 2 * u),
  in: u => u * u,
  out: u => 1 - (1 - u) * (1 - u),
  step: () => 0,
};
const clamp01 = u => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u;

/** A track's value at t, or undefined outside its span. keys: [[t, value, ease?], ...] sorted by t. */
export function sampleKeys(keys, t) {
  if (!keys.length || t < keys[0][0] || t > keys.at(-1)[0]) return undefined;
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const [t0, v0, ease = 'linear'] = keys[i], next = keys[i + 1];
  if (!next) return v0;
  const span = next[0] - t0, u = span > 0 ? clamp01((t - t0) / span) : 1;
  return mix(v0, next[1], u >= 1 ? 1 : (EASES[ease] ?? EASES.linear)(u));
}

/** The pose overrides of every track of one actor at time t: { key: value }. */
export function trackPose(tracks, actor, t) {
  const out = {};
  for (const [key, keys] of Object.entries(tracks?.[actor] ?? {})) { const v = sampleKeys(keys, t); if (v !== undefined) out[key] = v; }
  return out;
}

/** Catmull–Rom through points p[0..n-1] (arrays) at times ts, at time t (held at the ends). */
export function splineAt(ts, ps, t) {
  if (t <= ts[0]) return ps[0]; if (t >= ts.at(-1)) return ps.at(-1);
  let i = 0; while (t >= ts[i + 1]) i++;
  const u = (t - ts[i]) / (ts[i + 1] - ts[i]), p0 = ps[Math.max(0, i - 1)], p1 = ps[i], p2 = ps[i + 1], p3 = ps[Math.min(ps.length - 1, i + 2)];
  const u2 = u * u, u3 = u2 * u;
  return p1.map((_, k) => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3));
}

/**
 * Director shots from an edit's shot list. world: { actor(name) → actor, headPos(actor) → Vector3 }.
 */
export function shotsFromEdit(list, world) {
  const point = spec => {
    if (Array.isArray(spec)) return new T.Vector3(...spec);
    const { actor, offset = [0, 0, 0] } = typeof spec === 'string' ? { actor: spec } : spec;
    const a = world.actor(actor); if (!a) throw new Error(`The edit names an actor "${actor}" who is not in the cast`);
    return world.headPos(a).add(new T.Vector3(...offset));
  };
  const lens = l => {
    if (!l) return undefined;
    const f = l.focus;
    let focus = f;
    if (typeof f === 'string') focus = world.actor(f);
    else if (Array.isArray(f)) focus = new T.Vector3(...f);
    else if (f && f.pull) { const [a, b] = f.pull.map(world.actor); focus = t => world.headPos(a).lerp(world.headPos(b), EASES.smooth(clamp01((t - f.from) / (f.to - f.from)))); }
    return { ...l, focus };
  };
  return list.map(s => {
    const c = s.cam;
    const cam = c.keys
      ? t => { const ts = c.keys.map(k => k.t); return { pos: new T.Vector3(...splineAt(ts, c.keys.map(k => k.pos), t)), look: lookAlong(c.keys, t, point), fov: sampleKeys(c.keys.map(k => [k.t, k.fov ?? 40, 'smooth']), Math.min(Math.max(t, ts[0]), ts.at(-1))) }; }
      : (t, k) => ({ pos: new T.Vector3(...c.from.pos).lerp(new T.Vector3(...c.to.pos), k), look: point(c.from.look).lerp(point(c.to.look ?? c.from.look), k), fov: c.from.fov + ((c.to.fov ?? c.from.fov) - c.from.fov) * k });
    return { at: s.at, scene: s.scene, name: s.name, ...(s.dissolve ? { dissolve: s.dissolve } : {}), ...(s.lens ? { lens: lens(s.lens) } : {}), cam };
  });
}
function lookAlong(keys, t, point) {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1] ?? a, u = b === a ? 0 : EASES.smooth(clamp01((t - a.t) / (b.t - a.t)));
  return point(a.look).lerp(point(b.look ?? a.look), u);
}

/**
 * Problems with an edit, as sentences (empty when it is sound): unknown actors, keys out of order, unknown eases,
 * values that do not match in shape, shots out of order or missing a camera.
 */
export function checkEdit(edit, { cast = [], scenes = [] } = {}) {
  const errors = [];
  (edit.shots ?? []).forEach((s, i) => {
    const where = `Shot ${i + 1} (${s.name ?? 'unnamed'})`;
    if (typeof s.at !== 'number') errors.push(`${where} has no start time`);
    if (i && s.at <= edit.shots[i - 1].at) errors.push(`${where} starts before the shot ahead of it`);
    if (scenes.length && !scenes.includes(s.scene)) errors.push(`${where} is in an unknown scene "${s.scene}"`);
    if (!s.cam || !(s.cam.keys?.length || (s.cam.from && s.cam.to))) errors.push(`${where} has no camera`);
    for (const ref of [s.lens?.focus, s.cam?.from?.look, s.cam?.to?.look, ...(s.cam?.keys ?? []).map(k => k.look), ...(s.lens?.focus?.pull ?? [])].flat())
      if (cast.length && (typeof ref === 'string' || ref?.actor) && !cast.includes(ref.actor ?? ref)) errors.push(`${where} names "${ref.actor ?? ref}", who is not in the cast`);
  });
  for (const [actor, channels] of Object.entries(edit.tracks ?? {})) {
    if (cast.length && !cast.includes(actor)) errors.push(`Tracks for "${actor}", who is not in the cast`);
    for (const [key, keys] of Object.entries(channels)) {
      keys.forEach((k, i) => {
        if (i && k[0] < keys[i - 1][0]) errors.push(`${actor}.${key}: key ${i + 1} (t ${k[0]}) comes before the key ahead of it`);
        if (k[2] !== undefined && !EASES[k[2]]) errors.push(`${actor}.${key}: unknown ease "${k[2]}"`);
        if (Array.isArray(k[1]) !== Array.isArray(keys[0][1]) || (Array.isArray(k[1]) && k[1].length !== keys[0][1].length)) errors.push(`${actor}.${key}: key ${i + 1} has a different shape of value`);
      });
    }
  }
  return errors;
}

const r3 = v => (Array.isArray(v) ? v : v.toArray()).map(x => Math.round(x * 1000) / 1000);
/**
 * Put a camera set-up ({ pos, look, fov }; arrays or Vector3s) into a shot of the edit, as the studio's free camera
 * does. as: 'from' (where the shot starts) or 'to' (where it ends) for a from/to camera; 'key' adds (or replaces) a
 * key at film time t. A from/to camera that gets a key becomes a keyed one, with its start and end as the first and
 * last keys (at the shot's start and `end`); its move is then even in time, no longer eased.
 */
export function placeCamera(shot, cam, { as = 'key', t, end } = {}) {
  const set = { pos: r3(cam.pos), look: r3(cam.look), fov: Math.round(cam.fov * 10) / 10 };
  const c = shot.cam ??= {};
  if (as === 'from' || as === 'to') {
    if (c.keys) throw new Error('This shot has a keyed camera: add a key at the playhead instead');
    c[as] = set; c.from ??= set; c.to ??= structuredClone(set);
    return shot;
  }
  if (typeof t !== 'number') throw new Error('A camera key needs a time');
  if (!c.keys) {
    c.keys = c.from ? [{ t: shot.at, ...c.from }, ...(end > shot.at ? [{ t: end, ...(c.to ?? c.from) }] : [])] : [];
    delete c.from; delete c.to;
  }
  c.keys = c.keys.filter(k => Math.abs(k.t - t) > 1e-6);
  c.keys.push({ t, ...set }); c.keys.sort((a, b) => a.t - b.t);
  return shot;
}
