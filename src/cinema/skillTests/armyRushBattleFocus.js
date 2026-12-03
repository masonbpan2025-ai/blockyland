// Round 06 of the army-rush-battle test (film/guides/ARMY_RUSH_BATTLE.md): AT MOST FIVE IN FOCUS, AND THOSE FEW SHARP
// (film/guides/CAMERA_SHOTS.md section 21, with "The few in focus are sharp", the user's note of 2026-11-30 23:55). Every
// shot that is not a big view (section 21's one exception) names its few: the one to five people it is about. Its lens
// is cineCrowdShots.fewSharp on their heads (each of them sharp; the men behind them as soft as that allows), and the
// battle's copies that would still be read on any frame of the shot (a head 34 px or more of 1080 and blurred by under 15%
// of its width: section 21's 40 px and 12%, with a margin), or that stand in front of the nearest of the few inside the
// picture, or within 2.6 m of the lens, are left out of that shot from its first frame to its last (never inside a shot:
// a look does not change in view). "Make the few, not the many": the copies are never what the viewer reads.
// Nothing here needs a browser: the film (armyRushBattleFilm.js) and tests/armyRushBattleFocus.test.js both call it.
import * as T from 'three';
import * as CS from '../cineCrowdShots.js';
import { camAxes, toScreen, LETTERBOX } from '../cineShots.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
/** How high a copy's head is: a man on foot 1.62 m (cineCrowdShots.readableOf's), a rider on a horse of 1.42 about 2.55 m. */
export const HEAD_UP = { foot: 1.62, horse: 2.55 };

/**
 * A shot's lens on its few: fewLensOf(cam, heads, { behind, soft }) -> t -> the camera with its own lens (fewSharp), keeping
 * the camera's other properties (a whip's window, a spot). heads(t) -> [Vector3]: where the few's heads are at t, read from
 * the battle and the marks (not from the figures, which are posed after the lens is asked).
 */
// (round 11, Opus M1: the lens focused on marks, not on the figures, and opened to f/0.22-0.27 on a window of a few decimetres: a raider leaning in, a head turning or
// a body lying along the lens left it and went soft. Opt-in: `posed(t)` -> the few's heads read from the posed figures on a frame the director has posed (null: the
// marks' `heads`); `pad` (m): the lens keeps at least pad in front of and behind the few's middle sharp; `min`: the f-number it never opens past)
export function fewLensOf(cam, heads, { behind = 6, soft = .9, share = .18, pad = 0, min = .22, posed = null, inFrame = false } = {}) {   // (inFrame: only the heads inside the picture, or a little beyond its edge, count)   // (round 07: 0.9 px, the brief's 'about 1 px': at 0.7 a front rank's own jitter stopped the lens down and every rank behind stayed readable)
  const out = (t, k) => { const c = cam(t, k); if (!c?.pos) return c; const h0 = (posed && posed(t)) || heads(t); if (!h0?.length) return c;
    let h = h0.filter(Boolean); if (inFrame) { const ax = camAxes(c), seen = h.filter(p => { const q = toScreen(c, p, 16 / 9, ax); return q.z > 1.6 && Math.abs(q.x) < 1.12 && Math.abs(q.y) < 1.12; }); if (seen.length) h = seen; }   // (a head within 1.6 m of the lens is a body passing it: it does not pull the focus)
    if (pad > 0 && h.length) { const f = camAxes(c).fwd, m = h.reduce((s, p) => s.add(p), V(0, 0, 0)).divideScalar(h.length); h = [...h, m.clone().addScaledVector(f, -pad), m.clone().addScaledVector(f, pad)]; }
    return CS.fewSharp(c, h, { behind, soft, share, min }); };
  for (const key of ['whip', 'spot', 'blow', 'rider', 'parts', 'overs', 'pair']) if (cam?.[key] !== undefined) out[key] = cam[key];
  out.heads = heads; return out;
}

/**
 * KEEP OUT: who of the battle is left out of a shot. keepOut({ battle, cam, from, to, few, heads, ground, step, headOf, dead })
 * -> Set of man ids. cam(t) -> { pos, look, fov, lens } (the shot's own lens: fewLensOf); few: ids of the battle's men the
 * shot is about (kept); heads(t): the few's heads (the nearest of them is the depth nothing may stand in front of);
 * headOf(m, t) -> Vector3 (a man's head; default: his place and HEAD_UP by kind); dead(m, t) -> true when he lies dead (a
 * body on the snow hides nobody and is read by nobody). A man is left out when, on any frame sampled every `step` s:
 *   - he is readable: inside the picture (with a margin for a man sliding in), his head `big` px or more of 1080 and
 *     blurred by under `soft` of its width by the shot's lens;
 *   - he stands in front of the nearest of the few by more than `front` m with his head or his middle inside the picture;
 *   - he is within `near` m of the lens (nobody of a crowd stands in the lens: the crowd test's offLens).
 */
// (round 08: keepBehind (m): a copy that stands this far or more behind the farthest of the few is kept even when it can be read: a block's own ranks behind its
// five, 1.5-9 m back, can never be soft at a lens that holds the five sharp, and taken out they left the five on empty snow, round 08's b2 frames)
export function keepOut({ battle, cam, from, to, few = [], heads = null, ground = 0, step = 2 / 30, headOf = null, dead = null, big = 34, soft = .13, front = .35, near = 3.0, margin = 1.08, half = { foot: .45, horse: 1.2 }, aspect = 16 / 9, letterbox = LETTERBOX, men = null, keepBehind = null }) {
  const out = new Set(), keep = new Set(few), list = (men ?? battle.men).filter(m => !keep.has(m.id));
  const head = headOf ?? ((m, t) => { const w = battle.where(m.idx, t); return V(w.x, ground + (m.kind === 'horse' ? HEAD_UP.horse : HEAD_UP.foot) * (m.tall ?? 1), w.z); });
  for (let t = from; t < to - 1e-6; t += step) {
    const c = cam(t); if (!c?.pos) continue;
    const ax = camAxes(c), lens = c.lens, d = lens?.focus === undefined ? null : typeof lens.focus === 'number' ? lens.focus : lens.focus.clone().sub(c.pos).dot(ax.fwd);
    const hs = heads ? heads(t).filter(Boolean) : [], zNear = hs.length ? Math.min(...hs.map(p => p.clone().sub(c.pos).dot(ax.fwd))) : Infinity, zFar = hs.length ? Math.max(...hs.map(p => p.clone().sub(c.pos).dot(ax.fwd))) : Infinity;
    for (const m of list) {
      if (out.has(m.id) || dead?.(m, t)) continue;
      const p = head(m, t); if (!p) continue;
      const dx = p.x - c.pos.x, dz = p.z - c.pos.z;
      if (dx * dx + dz * dz < near * near) { out.add(m.id); continue; }
      const q = toScreen(c, p, aspect, ax); if (!(q.z > .2)) continue;
      const inY = Math.abs(q.y) <= 1 - 2 * letterbox + .08, inX = Math.abs(q.x) <= margin;
      // (round 07, Gemini R2: by the figure's box, not one point: a man whose head is just outside the edge still pokes his shoulders, or a horse its length, into the picture)
      const hx = (half[m.kind] ?? half.foot) / (Math.max(.2, q.z) * Math.tan(c.fov * Math.PI / 360) * aspect);
      if (q.z < zNear - front && Math.abs(q.x) <= 1.02 + hx) { const mid = toScreen(c, V(p.x, ground + 1.0, p.z), aspect, ax); if (inY || Math.abs(mid.y) <= 1) { out.add(m.id); continue; } }
      if (!inX || !inY) continue;
      if (keepBehind !== null && q.z > zFar + keepBehind) continue;
      const px = CS.headPx(c.fov, q.z, .5 * (m.tall ?? 1)); if (px < big) continue;
      const blur = d && lens?.fstop ? CS.blurAt(c.fov, lens.fstop, Math.max(.2, d), q.z) : 0;
      if (blur <= soft * px) out.add(m.id);
    }
  }
  return out;
}

/**
 * The builder's count on a frame (section 21: "Check it"): focusOf(c, { figures, copies, few }) -> { all, figures, copies,
 * few: [{ name, blur, head, share }] }. figures/copies: as cineCrowdShots.readableOf takes them; few: the shot's own
 * [{ name, at: Vector3 }], each with the blur of its head by the lens (px of 1080) and that blur's share of its width
 * (a story figure soft when its share is over `softShare`).
 */
export function focusOf(c, { figures = [], copies = [], few = [] } = {}, { softShare = .02 } = {}) {
  const r = CS.readableOf(c, { figures, copies }), ax = camAxes(c), d = c.lens?.focus === undefined ? null : typeof c.lens.focus === 'number' ? c.lens.focus : c.lens.focus.clone().sub(c.pos).dot(ax.fwd);
  // (round 07, Opus B1: the soft copies in view, so a battle shot that shows its few on an empty stage is caught by the count: a head inside the picture,
  //  8 px or more, not readable)
  let softN = 0; for (const f of copies) { if ((f.dead ?? 0) > .5) continue; const q = toScreen(c, V(f.x, (f.y ?? 0) + (f.up ?? 1.62) * (f.tall ?? 1), f.z), 16 / 9, ax); if (!(q.z > .3) || Math.abs(q.x) > 1 || Math.abs(q.y) > 1) continue; if (CS.headPx(c.fov, q.z, .5) >= 8) softN++; }
  const F = few.map(({ name, at }) => { const z = at.clone().sub(c.pos).dot(ax.fwd), head = CS.headPx(c.fov, Math.max(.2, z)), blur = d && c.lens?.fstop ? CS.blurAt(c.fov, c.lens.fstop, Math.max(.2, d), Math.max(.2, z)) : 0;
    return { name, z: +z.toFixed(2), head: +head.toFixed(0), blur: +blur.toFixed(2), share: +(blur / head).toFixed(4), soft: blur / head > softShare }; });
  return { all: r.all, figures: r.figures.map(f => f.name), copies: r.copies, soft: Math.max(0, softN - r.copies), few: F };
}
