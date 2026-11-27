// The camera side of a fight, from the list of impacts (film/guides/CAMERA_SHOTS.md):
//   hitStop(impacts)        the bodies freeze for 2-3 frames on a landed blow, then catch up (no jump after the freeze)
//   impactCam(cam, impacts) a directional shake, a little roll and a lens punch-in on each blow the camera sees
//   cutPace(shots, windows) how long the shots of a battle run, against the pace the guide asks for
// An impact is { t, weight (1 light, 2 medium, 3+ heavy), res?, at?: [x, y, z], dir?: [x, y, z], hero?, felt? }:
// `at` is where the blow lands, `dir` the way the one struck is thrown, `felt` an event the whole shot feels even off
// screen (a ram on the gate, an explosion), `hero` a blow given or taken by the hero (stronger).
// Everything is a pure function of the film clock t, like the rest of the director.
// The shot grammar (frameFor, pushIn, truck, travelCam, whipIn, blowOrbit, rackFocus, wipeAcross, sequence,
// flashMontage, paceOf, SHOT_KINDS, auditCamera and the check's limits) lives in cineShots.js and is exported from here.
import * as T from 'three';
import { slowMo } from './cineShots.js';
export * from './cineShots.js';

export const FPS = 24;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** What a blow does to time and the lens, by weight (the guide's table, section 4). */
export function impactTier(i) {
  const blocked = i.res === 'block' || i.res === 'dodge' || i.res === 'miss';
  const w = i.weight ?? 2;
  let tier;
  if (w >= 3) tier = { stop: 3 / FPS, shake: .22, punch: .07, roll: .03 };
  else if (w >= 2 && !blocked) tier = { stop: 2 / FPS, shake: .1, punch: .03, roll: .012 };
  else if (i.res === 'parry') tier = { stop: 1 / FPS, shake: .08, punch: 0, roll: .01 };
  else tier = { stop: 0, shake: .04, punch: 0, roll: 0 };
  if (i.hero) tier = { ...tier, shake: tier.shake * 1.25, punch: tier.punch && tier.punch + .01 };
  if (i.stop !== undefined) tier.stop = i.stop;
  if (i.shake !== undefined) tier.shake = i.shake;
  if (i.punch !== undefined) tier.punch = i.punch;
  if (i.roll !== undefined) tier.roll = i.roll;
  return tier;
}

/**
 * (2026-11-27) What a blow does to time and the lens IN A SWORD FIGHT, from the two sword-fight references (herobrine-revenge
 * 1:55-2:20, herobrine-vs-steve 1:00-1:15): none of their 29 contacts of steel on steel shows a frozen frame at 30 fps
 * (sparks, a smear and a flash mark them), and the one blow that decides is played in SLOW MOTION, about 15 frames at 1/4
 * to 1/6 (HS 1:10.067-.567), not frozen. fightTier(i) is impactTier(i) with those two changes:
 *   - a blow met by a blade, a haft, a board or the air (res: 'parry' | 'block' | 'bind' | 'dodge' | 'miss', or on:
 *     'blade' | 'board' | 'air') has stop 0, whatever its weight (impactTier: 1 frame on a parry, 3 on a heavy blow);
 *   - finisher: true has stop 0 and carries slow: { rate: 1/5, frames: 15 } (i.rate, i.slowFrames change them): give the
 *     impacts to finisherSlowMo for the scene's clock.
 * Shake, punch-in and roll are impactTier's. Pass it to hitStop and impactCam: hitStop(impacts, { tier: fightTier }).
 * impactTier itself is unchanged: the older films (a parry's 1 frame, the pillager trailer's 2-4 frames on a landed
 * blow) play as before; a blow that LANDS on a body in a fight keeps its 2-3 frames here too unless it is the finisher.
 */
export function fightTier(i) {
  const t = impactTier(i), steel = ['parry', 'block', 'bind', 'dodge', 'miss'].includes(i.res) || ['blade', 'board', 'air'].includes(i.on);
  if (i.finisher) return { ...t, stop: i.stop ?? 0, slow: { rate: i.rate ?? 1 / 5, frames: i.slowFrames ?? 15 } };
  return steel ? { ...t, stop: i.stop ?? 0 } : t;
}
/**
 * The scene's clock for a fight's finisher: finisherSlowMo(impacts, { fps = 30, after = 1, out = 3 }) -> a timeRamp
 * (cineShots.slowMo), or null when no impact says finisher: true. From `after` frames after the contact the scene runs at
 * the finisher's rate (1/5) for its frames (15 FILM frames: 3 of the scene's), and comes back to full speed over `out`
 * frames. Everything in the scene is posed with warp(t); a cut or a sound for a scene event goes at warp.film(event);
 * the film is warp.lost(end) longer (0.4 s). Slow motion is never hitStop (CAMERA_SHOTS.md section 17).
 */
export function finisherSlowMo(impacts, { fps = 30, after = 1, out = 3 } = {}) {
  const i = impacts.find(i => i.finisher); if (!i) return null;
  const { slow } = fightTier(i), from = i.t + after / fps;
  return slowMo({ from, to: from + slow.frames / fps, rate: slow.rate, rate1: slow.rate, out, fps });
}

/**
 * Fight time with hit-stops: the bodies hold the pose of the contact for the blow's stop (2 frames medium, 3 heavy),
 * then run faster for `catchUp` seconds so the fight is back on time, never a jump. Freezes that would overlap the
 * catch-up of an earlier one are skipped (two blows in the same 0.2 s read as one). Returns warp(t) -> body time.
 */
export function hitStop(impacts, { catchUp = .12, tier = impactTier } = {}) {
  const stops = [];
  for (const i of [...impacts].sort((a, b) => a.t - b.t)) {
    const d = tier(i).stop;
    if (!(d > 0)) continue;
    const last = stops.at(-1);
    if (last && i.t < last.t + last.d + catchUp) continue;
    stops.push({ t: i.t, d });
  }
  const warp = t => {
    for (const { t: c, d } of stops) {
      if (t < c) return t;
      if (t < c + d - 1e-6) return c; // (a frame that lands exactly at the end of the stop moves on)
      if (t < c + d + catchUp) return c + (t - c - d) * (d + catchUp) / catchUp;
    }
    return t;
  };
  warp.stops = stops;
  return warp;
}

const _v = (p, fallback) => (p ? (p.isVector3 ? p.clone() : new T.Vector3(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0)) : fallback);

/** Is world point p inside the picture of camera c ({ pos, look, fov, roll }, 16:9)? Returns { seen, ndc: [x, y], dist }. */
export function inFrame(c, p, aspect = 16 / 9) {
  const fwd = c.look.clone().sub(c.pos).normalize();
  const up0 = Math.abs(fwd.y) > .99 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
  const right = new T.Vector3().crossVectors(fwd, up0).normalize(), up = new T.Vector3().crossVectors(right, fwd);
  const d = p.clone().sub(c.pos), z = d.dot(fwd);
  if (z <= .05) return { seen: false, ndc: [NaN, NaN], dist: d.length() };
  const th = Math.tan((c.fov * Math.PI / 180) / 2);
  const x = d.dot(right) / (z * th * aspect), y = d.dot(up) / (z * th);
  return { seen: Math.abs(x) <= 1 && Math.abs(y) <= 1, ndc: [x, y], dist: d.length() };
}

/**
 * Wrap a shot's camera (t, k) -> { pos, look, fov, roll?, lens? } with the impacts' camera work:
 *  - a directional kick on the impact frame along the blow (`dir`, else down), then a damped rebound;
 *  - a decaying handheld shake on top, a little roll;
 *  - a punch-in of the lens (fov narrower by `punch`), easing back over about half a second.
 * Scaled by distance (calibrated for a camera ~7 m from the blow; a wide 30 m off shakes harder in metres so it reads),
 * and a blow the camera does not see shakes it at a quarter (felt, not seen) unless the impact is `felt`.
 */
export function impactCam(cam, impacts, { tier = impactTier, ref = 7, unseen = .25, span = 1.1 } = {}) {
  const list = [...impacts].sort((a, b) => a.t - b.t);
  return Object.assign((t, k) => {
    const c = cam(t, k);
    let ox = 0, oy = 0, oz = 0, punch = 0, roll = c.roll ?? 0;
    for (const i of list) {
      const d = t - i.t;
      if (d < 0) break;
      if (d > span) continue;
      const tr = tier(i);
      if (!tr.shake && !tr.punch) continue;
      let scale = 1;
      if (i.at) {
        // where the blow is relative to this frame's camera (before the shake): a cut onto the aftermath still feels it
        const seen = inFrame(c, _v(i.at));
        scale = clamp((seen.dist || ref) / ref, .6, 2.5) * (seen.seen || i.felt ? 1 : unseen);
      }
      const env = Math.exp(-d * 7.5), kick = env * Math.cos(d * 34);
      const dir = _v(i.dir, new T.Vector3(0, -1, 0)).normalize();
      const amp = tr.shake * scale;
      ox += dir.x * amp * kick; oy += dir.y * amp * kick; oz += dir.z * amp * kick;
      // handheld tremor riding on the kick: several unrelated frequencies so it never looks like a sine
      const tremor = amp * .45 * Math.exp(-d * 6);
      ox += tremor * (Math.sin(d * 61.3 + i.t) + Math.sin(d * 23.1)) * .5;
      oy += tremor * (Math.sin(d * 47.9 + 1.3 + i.t) + Math.sin(d * 17.3)) * .35;
      oz += tremor * (Math.sin(d * 53.1 + 2.1) + Math.sin(d * 29.7 + i.t)) * .5;
      if (tr.roll) roll += tr.roll * (scale > .5 ? 1 : .3) * env * Math.cos(d * 24);
      if (tr.punch && scale > .5) punch = Math.max(punch, tr.punch * Math.exp(-d * 5.2));
    }
    if (!ox && !oy && !oz && !punch && roll === (c.roll ?? 0)) return c;
    const off = new T.Vector3(ox, oy, oz);
    return { ...c, pos: c.pos.clone().add(off), look: c.look.clone().addScaledVector(off, .45), fov: c.fov * (1 - clamp(punch, 0, .2)), roll };
  }, cam?.whip ? { whip: cam.whip } : {}); // (a whip's own window is passed on: cineShots.whipSmear)
}

/**
 * The pace of the cutting inside each window (a battle): shots of [{ at, end, name }], windows of
 * [{ from, to, name?, holds?: [shot names allowed up to `hold` s] }]. A shot counts for a window when most of it lies
 * inside. Returns per window { name, from, to, shots, mean, long: [...], short: [...] }.
 */
export function cutPace(shots, windows, { max = 2.5, min = .4, hold = 3.5, target = [1.5, 2.5] } = {}) {
  return windows.map(w => {
    const inside = shots.filter(s => {
      const a = Math.max(s.at, w.from), b = Math.min(s.end, w.to);
      return b - a > (s.end - s.at) / 2;
    }).map(s => ({ name: s.name, at: +s.at.toFixed(2), len: +(s.end - s.at).toFixed(2) }));
    const holds = new Set(w.holds ?? []);
    const long = inside.filter(s => s.len > (holds.has(s.name) ? hold : max));
    const short = inside.filter(s => s.len < min);
    const mean = inside.length ? +(inside.reduce((n, s) => n + s.len, 0) / inside.length).toFixed(2) : 0;
    return { name: w.name ?? `${w.from}-${w.to}`, from: w.from, to: w.to, shots: inside, mean, long, short, onPace: mean >= target[0] - .3 && mean <= target[1] && !long.length };
  });
}

/** Battle windows from the impacts themselves: blows less than `gap` s apart belong to one fight, padded by `pad`. */
export function combatWindows(impacts, { gap = 3, pad = .75 } = {}) {
  const ts = impacts.map(i => i.t).sort((a, b) => a - b), out = [];
  for (const t of ts) {
    const w = out.at(-1);
    if (w && t - w.last <= gap) w.last = t; else out.push({ first: t, last: t });
  }
  return out.filter(w => w.last > w.first).map(w => ({ from: +(w.first - pad).toFixed(2), to: +(w.last + pad).toFixed(2) }));
}
